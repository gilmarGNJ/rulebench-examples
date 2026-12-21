"""Local demonstration. No store, real order, customer file, or outbound call."""

from io import BytesIO
from pathlib import Path
import hashlib
import json
import sqlite3
import tempfile
from concurrent.futures import ThreadPoolExecutor

# Arbitrary illustration dimensions in points. Production dimensions depend on
# the selected book, binding, bleed, paper and final number of interior pages.
INSIDE = (576, 720)
WRAP = (1170, 738)
N = 24


def sample(i, size=None):
    from reportlab.pdfgen.canvas import Canvas
    from reportlab.lib.colors import HexColor

    raw = BytesIO()
    w, h = size or (INSIDE if i else WRAP)
    c = Canvas(raw, pagesize=(w, h), invariant=True)
    c.setFillColor(HexColor("#FFF4DC") if not i else HexColor("#FFFFFF"))
    c.rect(0, 0, w, h, stroke=0, fill=1)
    c.setLineWidth(4)
    c.setStrokeColor(HexColor("#213841"))
    c.setFillColor(HexColor("#213841"))
    if not i:
        c.setFont("Helvetica-Bold", 38)
        c.drawCentredString(w * 0.75, h * 0.76, "MY SHAPE BOOK")
        c.setFont("Helvetica", 22)
        c.drawCentredString(w * 0.25, h * 0.5, "Sample cover")
        c.line(w * 0.5 - 7, 0, w * 0.5 - 7, h)
        c.line(w * 0.5 + 7, 0, w * 0.5 + 7, h)
    x = w * (0.5 if i else 0.75)
    c.setFillColor(HexColor("#FEA278") if not i else HexColor("#FFFFFF"))
    c.setLineJoin(1)
    if i % 3 == 0:
        c.circle(x, h * 0.48, 110, fill=1)
    elif i % 3 == 1:
        c.roundRect(x - 106, h * 0.48 - 106, 212, 212, 19, fill=1)
    else:
        p = c.beginPath()
        p.moveTo(x - 118, h * 0.48 - 96)
        p.lineTo(x + 118, h * 0.48 - 96)
        p.lineTo(x, h * 0.48 + 120)
        p.close()
        c.drawPath(p, fill=1)
    c.setFillColor(HexColor("#213841"))
    c.setFont("Helvetica-Bold", 22)
    c.drawCentredString(x, h * 0.14, f"PAGE {i:02d}" if i else "COVER")
    c.showPage()
    c.save()
    return raw.getvalue()


def pack(records):
    """Match the template's slots, never arrival order or alphabetical filenames."""
    from pypdf import PdfReader, PdfWriter

    slots = {}
    for pos, data in records:
        if type(pos) is not int or not 0 <= pos <= N or pos in slots:
            raise ValueError("unexpected or repeated file")
        slots[pos] = data
    if len(slots) != N + 1:
        raise ValueError("missing file")
    cover, inside = PdfWriter(), PdfWriter()
    for pos in range(N + 1):
        src = PdfReader(BytesIO(slots[pos]), strict=True)
        if src.is_encrypted or len(src.pages) != 1:
            raise ValueError("one unencrypted page required")
        pg = src.pages[0]
        if (
            pg.rotation
            or pg.user_unit != 1
            or any(
                tuple(map(float, box)) != (0, 0, *(INSIDE if pos else WRAP))
                for box in (pg.mediabox, pg.cropbox)
            )
        ):
            raise ValueError("page geometry")
        (inside if pos else cover).add_page(pg)
    out = {}
    for name, pdf in (("cover.pdf", cover), ("interior.pdf", inside)):
        buf = BytesIO()
        pdf.write(buf)
        out[name] = buf.getvalue()
    return out


def enqueue(db, key, docs):
    """One local queue entry per store/order/line. No network calls.
    A live worker would reconcile uncertain responses with the provider before retrying.
    """
    if not key or set(docs) != {"cover.pdf", "interior.pdf"}:
        raise ValueError("a line key, cover and interior are required")
    digest = hashlib.sha256(
        b"".join(hashlib.sha256(docs[n]).digest() for n in sorted(docs))
    ).hexdigest()
    con = sqlite3.connect(db, timeout=10)
    try:
        with con:
            con.execute(
                "CREATE TABLE IF NOT EXISTS jobs (k TEXT PRIMARY KEY NOT NULL, digest TEXT NOT NULL)"
            )
            result = con.execute(
                "INSERT INTO jobs VALUES (?,?) ON CONFLICT(k) DO NOTHING", (key, digest)
            )
            if result.rowcount == 1:
                return "queued"
            old = con.execute("SELECT digest FROM jobs WHERE k=?", (key,)).fetchone()[0]
            return "duplicate" if old == digest else "hold"
    finally:
        con.close()


def check():
    from pypdf import PdfReader

    batch = [(i, sample(i)) for i in range(N + 1)]
    docs = pack(batch[::-1])
    assert [len(PdfReader(BytesIO(v)).pages) for v in docs.values()] == [1, N]
    assert "COVER" in PdfReader(BytesIO(docs["cover.pdf"])).pages[0].extract_text()
    assert [
        p.extract_text().strip() for p in PdfReader(BytesIO(docs["interior.pdf"])).pages
    ] == [f"PAGE {i:02d}" for i in range(1, N + 1)]
    assert docs == pack(batch)
    invalid = [
        batch[:-1],
        batch + [batch[1]],
        batch[:-1] + [(N, sample(N, (500, 710)))],
        [(0, docs["interior.pdf"])] + batch[1:],
        batch[1:],
    ]
    for bad in invalid:
        try:
            pack(bad)
        except ValueError:
            pass
        else:
            raise AssertionError("unsafe input accepted")
    with tempfile.TemporaryDirectory() as work:
        db = Path(work) / "print.db"
        key = "test-store/Order-12/line-1"
        with ThreadPoolExecutor(5) as pool:
            states = list(pool.map(lambda _: enqueue(db, key, docs), range(12)))
        assert states.count("queued") == 1 and states.count("duplicate") == 11
        changed = pack(batch[:1] + [(1, sample(2))] + batch[2:])
        assert enqueue(db, key, changed) == "hold"
        assert enqueue(db, key + "b", docs) == "queued"
    return {
        "pages": N,
        "files": N + 1,
        "invalid": len(invalid),
        "events": len(states),
        "queued": states.count("queued"),
        "duplicates": states.count("duplicate"),
    }


if __name__ == "__main__":
    print(json.dumps(check()))
