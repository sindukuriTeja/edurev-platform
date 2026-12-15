# Local textbook files

The reader stays inside the website. Chapter navigation covers every subject in syllabus-full.js.

Original PDFs and supplementary EduLearn lesson notes are separate tabs. A lesson note is never labelled an original book or PDF.

## Bundled original chapter

- File: math/shapes-and-space.pdf
- Book: NCERT Math-Magic 1, Chapter 1: Shapes and Space, 2019–2020 edition, 20 pages.
- Download source: https://cdn1.byjus.com/wp-content/uploads/2019/09/NCERT-Book-for-Class-1-Maths-Chapter-1.pdf
- Matched to syllabus key math and chapter title Shapes and Space. Other chapter numbers are not assumed to match the published edition.

## Add more original books

Copy an authorised PDF under textbooks/ and add an exact subject/chapter title mapping to textbook-library.js. The rest of the original textbook files are not included in this repository. Commercial or unavailable books are not fabricated from lesson notes.

You can also choose a PDF through the reader's file control to read it in the current browser session. This does not upload it or permanently add it to the website.

## Live-site PDF folder reader

The live reader can open an individual PDF, or connect a whole local folder without uploading its contents. Chapter filenames matching NCERT book code plus PDF index (for example aejm101.pdf and iemh201.pdf) are matched across the current CBSE catalogue. Other subjects can use subjectKey_chN.pdf. Whole-book files can use bookCode.pdf or subjectKey.pdf; these open the full PDF and do not imply a verified chapter page offset. Ambiguous duplicate filenames are skipped. Files remain available only for the current browser session.

A local proxy does not run on GitHub Pages. To make originals load automatically for every visitor, attach PDF files you are permitted to publish in textbook-library.js and include them in the public deployment. Publisher pages and missing files are not treated as original textbooks.


## ICSE / ISC publisher textbooks

The same in-site reader supports these PDFs. The published manifest is `cisce-textbook-manifest.js`; it now contains two complete historical public-domain drama scans mapped to Classes IX–XII. It must not be populated with syllabus PDFs, generated lesson notes or unrelated NCERT books.

1. Obtain the actual selected school/publisher PDFs with permission to publish them.
2. Generate a private mapping template: `python scripts/publish-cisce-textbooks.py --template textbooks/cisce-import/books.json`.
3. Fill the real title, edition, sourceFile, class and examination year. Remove unused school book alternatives. Confirm each unit's matching PDF page and optional topic pages. A book may map to several units; different prescribed readers can map to different units of one subject.
4. Validate: `python scripts/publish-cisce-textbooks.py --manifest textbooks/cisce-import/books.json --check`.
5. Prepare: run the same command without `--check`. It copies verified PDFs under `textbooks/cisce/` and builds the public manifest. Private local source paths are excluded from the public manifest.
6. Run reader/catalogue/browser checks and `node scripts/build-pages.cjs`, then deploy the resulting assets to Pages. The builder verifies the PDF signatures and hashes and includes every mapped file. Links stay on the website's own origin and respect the GitHub project path.

The importer rejects wrong class/year/title mappings, duplicates, out-of-range pages, missing or damaged PDFs and password-protected documents. A single file above 90 MiB or a collection above 850 MiB needs the PDF storage service instead of this static publishing path. It does not claim that missing source files were published.

## Verified online textbook pages

`cisce-publisher-pdfs.js` lists genuine public student-textbook previews. `cisce-publisher-pdf-runtime.js` resolves only their explicitly verified related topics. These preview files remain on the official publisher/retailer host and are displayed inside the website reader. They are not copied into the public repository. Teacher manuals, worksheets, front-matter-only previews and unrelated classes/topics are excluded. The viewer labels partial previews separately from complete historical works. See `curriculum-audit/cisce/ONLINE-PDFS.md` and `pdf-availability.csv` for coverage.
