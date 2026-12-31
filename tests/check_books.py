"""Check that the books work as static documents. Run with python3 tests/check_books.py."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import unittest


SHELF = Path(__file__).resolve().parents[1] / "books"
# Chapters, inline figures, glossary entries in the three first editions.
EDITIONS = {"vibe": (11, 11, 28), "decisions": (8, 10, 18), "writing": (8, 8, 17)}


class Page(HTMLParser):
    """Collect the reader's anchors, local files, captions and definitions without JS."""

    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = []
        self.references = set()
        self.files = set()
        self.titles = []
        self.chapters = []
        self.figures = []
        self.terms = set()
        self.texts = {tag: [] for tag in ("dt", "dd", "figcaption", "h2")}
        self.capturing = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.append(a["id"])
        for key in ("aria-controls", "aria-labelledby", "aria-describedby", "for"):
            self.references.update(a.get(key, "").split())
        for key in ("src", "href"):
            if key not in a:
                continue
            url = urlsplit(a[key])
            if url.path and not (url.scheme or url.netloc):
                self.files.add(url.path)
            elif not url.path and url.fragment:
                self.references.add(url.fragment)
        if tag == "section" and "chapter" in a.get("class", "").split():
            self.chapters.append(a["id"])
            self.titles.append(a["data-title"])
        if tag == "figure" and "lab" in a.get("class", "").split():
            self.figures.append((len(self.chapters), a["id"]))
        if "data-term" in a:
            self.terms.add(a["data-term"])
        if tag in self.texts:
            self.capturing = tag
            self.texts[tag].append("")

    def handle_data(self, data):
        if self.capturing:
            self.texts[self.capturing][-1] += data

    def handle_endtag(self, tag):
        if self.capturing == tag:
            self.capturing = None


class ReadingTests(unittest.TestCase):
    def check_links(self, page):
        self.assertEqual(len(set(page.ids)), len(page.ids), f"Duplicate id in {page.path}")
        self.assertFalse(page.references - set(page.ids))
        for file in page.files:
            self.assertTrue((page.path.parent / file).is_file(), f"{page.path}: {file}")

    def test_shelf(self):
        shelf = Page(SHELF / "index.html")
        self.check_links(shelf)
        self.assertIn("./books/index.html", Page(SHELF.parent / "index.html").files)
        for book in EDITIONS:
            self.assertIn(f"{book}/index.html", shelf.files)
            self.assertIn(f"plates/{book}.svg", shelf.files)

    def test_books(self):
        for book, (chapters, figures, terms) in EDITIONS.items():
            with self.subTest(book=book):
                page = Page(SHELF / book / "index.html")
                self.check_links(page)
                self.assertIn("../reader.js", page.files)
                self.assertIn("labs.js", page.files)
                self.assertEqual(page.chapters, [f"ch{i:02}" for i in range(1, chapters + 1)])
                self.assertEqual(len(page.texts["h2"]), chapters)
                self.assertTrue(all(page.titles))
                self.assertEqual(len(page.figures), figures)
                self.assertEqual(len(page.texts["figcaption"]), figures)
                counts = [0] * (chapters + 1)
                for (number, anchor), caption in zip(page.figures, page.texts["figcaption"]):
                    counts[number] += 1
                    self.assertTrue(caption.strip().startswith(f"图 {number}.{counts[number]}"), anchor)
                self.assertTrue(all(counts[1:]))
                self.assertEqual(len(page.texts["dt"]), terms)
                self.assertEqual(len(page.texts["dd"]), terms)
                self.assertTrue(all(d.strip() for d in page.texts["dd"]))
                self.assertEqual(len(set(page.texts["dt"])), terms)
                self.assertEqual(set(page.texts["dt"]), page.terms)


if __name__ == "__main__":
    unittest.main()
