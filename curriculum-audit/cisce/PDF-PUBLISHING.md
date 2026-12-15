# Publisher PDF support — 16 December 2026

Status: publishing/reader support is implemented and tested. A subsequent online-source update added two complete historical drama scans and 63 genuine public textbook previews; see ONLINE-PDFS.md.

- Every one of the 204 courses and 1,385 units can have a verified PDF mapping. Whole-book start pages and individual topic pages are supported.
- The publishing tool checks actual PDF structure, page ranges, exact class/examination year/chapter title, duplicate mappings and Pages size budgets.
- Public assets contain file hashes, title, edition, page count and chapter/page mappings. Private source-file paths and rights notes are not copied to the public manifest.
- The static build includes every mapped PDF, checks its file signature and SHA-256, and preserves the GitHub project path. PDFs open in the existing website reader.
- `cisce-textbook-manifest.js` now contains the verified historical full-text editions; copyrighted publisher previews are indexed separately and embedded from their source host. Missing files remain clearly distinguished from supplementary lesson notes and syllabus documents.
- A private mapping template for all courses is available at `textbooks/cisce-import/books.json` in the source checkout; this folder is ignored by Git.

Validation: `verify-cisce-pdf-import.py` rejects wrong editions/classes/titles, invalid pages, duplicate mappings, HTML, incomplete PDFs and password-protected PDFs. `verify-cisce-published-pdfs.cjs` checks all course mappings and atomic runtime validation. `verify-cisce-pdf-browser.cjs` uses a clearly labelled synthetic test PDF, intercepted only in the test browser, to verify the in-site iframe, chapter/topic page navigation, notes/PDF switching and absence of external tabs. Test PDFs are not shipped as textbooks. Existing CBSE reader and curriculum regressions also pass.

To complete the book publication, provide the actual school/publisher PDFs that may be published, along with their title/edition and class. The previous NCERT permission and NCERT backend do not supply ICSE/ISC publisher books.
