"""Reproduce the check-then-insert race and compare a unique, atomic enqueue."""

from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path
import sqlite3
import tempfile
from threading import Barrier
import unittest

from print_check import enqueue


class RetryTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.db = Path(folder.name) / "queue.sqlite"
        self.key = "shop-4/order-6/line-3"
        self.docs = {"cover.pdf": b"cover A", "interior.pdf": b"interior B"}

    def test_select_then_insert_is_not_a_lock(self):
        with closing(sqlite3.connect(self.db)) as con:
            con.execute("CREATE TABLE jobs (k TEXT NOT NULL)")
            con.commit()

        everyone_has_read = Barrier(12, timeout=10)

        def unsafe(_):
            with closing(sqlite3.connect(self.db, timeout=10)) as con:
                seen = con.execute(
                    "SELECT 1 FROM jobs WHERE k = ?", (self.key,)
                ).fetchone()
                everyone_has_read.wait()
                if not seen:
                    with con:
                        con.execute("INSERT INTO jobs VALUES (?)", (self.key,))

        with ThreadPoolExecutor(12) as pool:
            list(pool.map(unsafe, range(12)))
        with closing(sqlite3.connect(self.db)) as con:
            # This positive control deliberately reproduces the bad result.
            self.assertEqual(con.execute("SELECT COUNT(*) FROM jobs").fetchone()[0], 12)

    def test_atomic_insert_and_changed_files(self):
        ready = Barrier(12, timeout=10)

        def replay(_):
            ready.wait()
            return enqueue(self.db, self.key, self.docs)

        with ThreadPoolExecutor(12) as pool:
            self.assertEqual(
                Counter(pool.map(replay, range(12))), {"queued": 1, "duplicate": 11}
            )

        reversed_docs = dict(reversed(self.docs.items()))
        self.assertEqual(enqueue(self.db, self.key, reversed_docs), "duplicate")
        revision = dict(self.docs)
        revision["cover.pdf"] = b"cover B"
        self.assertEqual(enqueue(self.db, self.key, revision), "hold")
        self.assertEqual(enqueue(self.db, self.key, self.docs), "duplicate")
        self.assertEqual(enqueue(self.db, "shop-4/order-6/line-4", self.docs), "queued")
        with closing(sqlite3.connect(self.db)) as con:
            self.assertEqual(con.execute("SELECT COUNT(*) FROM jobs").fetchone()[0], 2)

    def test_incomplete_files_do_not_reserve_the_key(self):
        with self.assertRaises(ValueError):
            enqueue(self.db, self.key, {"cover.pdf": b"cover A"})
        with self.assertRaises(ValueError):
            enqueue(self.db, "", self.docs)
        self.assertEqual(enqueue(self.db, self.key, self.docs), "queued")


if __name__ == "__main__":
    unittest.main(verbosity=2)
