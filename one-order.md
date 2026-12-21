# Twelve retries, one print order

Imagine your store sells personalized books. The checkout sends a paid event. Your server records the order but the connection drops before it can reply. A moment later, the same purchase arrives again. Do you print a second book?

Here's the slightly harder version. What if the second request arrives while the first is still checking whether the book exists?

The [experiment](test_replay.py) in this repository uses twelve Python threads, one temporary SQLite database and no printer. Run it from the repository root with Python 3.12 or 3.13.

```sh
python test_replay.py
```

All three tests should pass. One passes by producing twelve copies of the same job. That odd choice makes the rest of the experiment useful.

## Make the race happen on purpose

A straightforward handler looks up a key and inserts the job if the lookup comes back empty. Reading this code from top to bottom, it's easy to imagine one request finishing before the next reaches the first line.

```python
seen = con.execute(
    "SELECT 1 FROM jobs WHERE k = ?", (key,)
).fetchone()
if not seen:
    with con:
        con.execute("INSERT INTO jobs VALUES (?)", (key,))
```

Start two requests with separate connections. A looks, sees no row and pauses. B looks, sees no row and inserts. When A resumes, its local variable still says the table was empty. Both inserts succeed if the column allows duplicates.

An ordinary test might hit that sequence once in a hundred runs. Adding a sleep makes a slow test with the same uncertainty. Instead, put a meeting point between the read and the decision.

```python
everyone_has_read = Barrier(12, timeout=10)  # shared by the test workers
# Each worker performs its own SELECT, then:
everyone_has_read.wait()
```

The [barrier](https://docs.python.org/3/library/threading.html#barrier-objects) holds the first eleven workers until the twelfth has read the empty table. Now every worker has the same stale answer. SQLite can serialize the writes perfectly and still end up with twelve jobs. The test asserts that exact failure in a disposable table.

## Let the insert decide

A delivery ID identifies a particular message. A store, order and line together identify the thing we're about to print. That distinction matters when different events describe the same line, or two books on the same order belong to different people.

For this example the three identifiers are controlled and never contain a slash. A production schema can use a composite key and keep each value in its own column.

```sql
CREATE TABLE jobs (
    k TEXT PRIMARY KEY NOT NULL,
    digest TEXT NOT NULL
);
INSERT INTO jobs (k, digest) VALUES (?, ?)
ON CONFLICT(k) DO NOTHING;
```

Here the database decides whether a job already exists as part of the write. SQLite's [conflict target](https://www.sqlite.org/lang_upsert.html) singles out this particular uniqueness rule. A missing required value should still be an error.

The Python [implementation](print_check.py) checks the cursor's [row count](https://docs.python.org/3/library/sqlite3.html#sqlite3.Cursor.rowcount). When it inserted one row, it returns `queued`. Otherwise it compares the stored digest with the incoming files. The connection's context manager finishes the transaction before the function returns to its caller.

| Input | Result | Rows after the step |
|---|---|---:|
| Twelve deliveries of the same line | One queued, eleven duplicates | 1 |
| The same files listed in reverse order | Duplicate | 1 |
| The same line with a replacement cover | Hold for review | 1 |
| A second line on that order | Queued | 2 |

The demo checks the two required filenames and processes them in a fixed order. The digest compares file bytes. A newly exported PDF with a different timestamp could look identical and still trigger review. That's a deliberate bias toward a pause when a reprint might cost money. Here `hold` is a return value. A real application would also record that decision and alert someone.

## The last gap is outside the database

Suppose a worker sends the print request, the printer accepts it, and the worker crashes before saving the printer's job number. The database still has one row. A blind retry could still produce two books.

Use the provider's idempotency mechanism where available. Otherwise, record a stable external reference before sending, look up an uncertain request, and leave the job on hold if the provider cannot confirm its state. A useful next test is to make a fake printer save a job and then drop the response. Count the books it accepted as well as the rows your own application saved.

---

*Independent engineering example created with OpenAI Codex. The results above come from local tests with synthetic data.*
