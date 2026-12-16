# IGCSE textbook PDFs

Reviewed 16 December 2026. The update contains 40 genuine public student-book samples from Cambridge University Press & Assessment and Hachette Learning, plus two complete historical prescribed reading texts. There are 78 topic mappings across 33 subject options, shared by Classes 9 and 10. This is partial coverage of the 69-option catalogue. It does not supply complete textbooks for every subject.

Publisher samples remain on `assets.cambridge.org` and `media.hachettelearning.com`, embedded directly in the existing reader. They are not copied into the deployment or proxied around access restrictions. Each sample has a recorded publisher, source page, byte count, page count, SHA-256 hash and exact topic/page mappings in `igcse-textbook-pdfs.js`. Editions can differ from a school's current book. A link means relevant published sample pages are available; it does not mean the entire topic or syllabus is covered.

The two complete historical scans are separate 2028 Literature in English (0475) reading options:

- William Shakespeare, *The Tempest*: 1914 school edition edited by William Allan Neilson, Scott, Foresman and Company, 216 PDF pages. Opens at the edition's title page (PDF page 7). Source: https://archive.org/details/shakespearestemp01shak
- Jane Austen, *Pride and Prejudice*: historical Adelphi edition, Martin Secker, 462 PDF pages. This copy is undated; 1813 is the novel's original publication year, not a verified date for this edition. Opens at Chapter 1 (PDF page 29). Source: https://archive.org/details/prideprejudice0000jane_a5n5

Both preserve the complete original PDF files. Their layout, spelling and notes may differ from a modern school edition. The Tempest's final act and Pride and Prejudice's Chapter 61 were checked. These texts are prescribed alternatives for 2028, rather than compulsory choices for every learner. The earlier Lamb retelling and stage adaptation returned by the searches were rejected.

The exact source hashes are checked by the static build. `igcse-textbook-runtime.js` validates trusted hosts, board, class, exact chapter/topic names, page bounds and duplicate links. Unmapped topics return no PDF: no whole-chapter, whole-subject or NCERT fallback is used. The existing reader labels samples and complete texts separately, shows coverage beside the syllabus, and keeps navigation inside the website.

Teacher-training excerpts, front matter without relevant teaching pages, answer keys, publisher policies, protected books and unrelated files were excluded. Original supplementary practice is not represented as publisher textbook content or publisher answer keys.

Validation uses `scripts/verify-igcse-pdfs.cjs`, `scripts/verify-igcse-pdf-browser.cjs`, and `scripts/verify-igcse-pdf-sources.py`, together with the existing IGCSE, CBSE, CISCE and reader regression checks. Screenshots and raw research files remain in the ignored `sources/` folder. The public static build contains only website assets and the two historical PDF files.
