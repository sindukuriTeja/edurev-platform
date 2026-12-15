# CBSE / NCERT catalogue audit — 2026–27

Reviewed on 15 December 2026. The user selected the current 2026–27 edition.

## Installed coverage

12 classes, 64 available core courses, 90 NCERT books/parts, 843 chapter entries and 1,673 topic entries.

| Class | Courses | Chapter entries | Available courses |
| --- | ---: | ---: | --- |
| 1 | 3 | 41 | Mathematics, English, Hindi |
| 2 | 3 | 50 | Mathematics, English, Hindi |
| 3 | 4 | 56 | Mathematics, English, Hindi, The World Around Us |
| 4 | 4 | 49 | Mathematics, English, Hindi, The World Around Us |
| 5 | 4 | 47 | Mathematics, English, Hindi, The World Around Us |
| 6 | 5 | 54 | Mathematics, English, Hindi, Science, Social Science |
| 7 | 5 | 62 | Mathematics, English, Hindi, Science, Social Science |
| 8 | 5 | 57 | Mathematics, English, Hindi, Science, Social Science |
| 9 | 5 | 62 | Mathematics, English, Hindi, Science, Social Science |
| 10 | 6 | 99 | Mathematics, English — Language and Literature, Hindi Course A, Hindi Course B, Science, Social Science |
| 11 | 10 | 131 | Mathematics, Physics, Chemistry, Biology, English Core, Hindi Core, Business Studies, Accountancy, Economics, Computer Science |
| 12 | 10 | 135 | Mathematics, Physics, Chemistry, Biology, English Core, Hindi Core, Business Studies, Accountancy, Economics, Computer Science |

This is the website’s available core-course catalogue. It is not the complete CBSE offering of languages, arts/humanities, skills, electives or advanced-level options. Senior subject choices depend on the school. Class 10 Hindi A and Hindi B are alternatives.

## Corrections

- Replaced older primary books with current Joyful Mathematics, Maths Mela, Mridang, Santoor, Sarangi, Veena and Our Wondrous World.
- Removed incorrectly advertised separate NCERT EVS/Social Science/Computer courses in Classes 1–2 and separate Science courses in Classes 3–5. The World Around Us is available in Classes 3–5.
- Installed current Ganita Prakash, Poorvi, Malhar, Curiosity and Exploring Society books in Classes 6–8, including Part II volumes. Grade 8 Social Science Part II uses the currently supplied June 2026 edition, rather than the recalled February version.
- Installed Grade 9 Ganita Manjari, Kaveri, Ganga, Exploration and Understanding Society, including second volumes.
- Corrected missing and wrapped chapter names, including Grade 4 Santoor, Grade 5 Veena and Grade 6 local government chapters.
- Restored poems alongside English prose readings. Corrected the non-contiguous Flamingo poetry PDF filenames (11–15).
- Separated Class 10 Hindi A/B. Added senior English Core and Hindi Core.
- Corrected Economics: XI uses Statistics and Microeconomics; XII uses Macroeconomics and Indian Economic Development. NCERT catalogue grade labels alone were not used for this assignment.
- Preserved book-specific printed chapter numbers, PDF file indices and unique application IDs separately. This fixes multipart routing and reader selection.
- Added official syllabus/contents links. English and Computer Science also show verified syllabus areas outside chapter lists. Computer Science enrichment/reference chapters are labelled.
- Isolated the new CBSE keys from other boards that still reference older data.

## Topic and resource scope

Topics follow the official contents pages. Where those pages do not enumerate subsections, the website deliberately provides one whole-chapter lesson. This audit does not certify every subheading inside every chapter or every sentence of teaching content.

Old generic CBSE explanations containing incorrect board/class metadata are no longer used for the new catalogue. Supplementary question/answer pairs are displayed together on the website. Some practice consists of supplied-note recall and selected maths examples; it is not a comprehensive academic practice bank, a CBSE sample paper, or a complete NCERT exercise answer key. The orientation quizzes and self-review tasks are labelled accordingly. Chapter teaching notes and official exercise solutions still require subject-by-subject authoring and review.

The original-PDF reader runs with the local preview server. It downloads a chapter on first use and checks that the response is a complete PDF before displaying it. Network failures produce a retry message instead of showing an HTML error as a textbook. This local preview is not a published deployment. Open index.html directly for static browsing; run the server for on-demand original PDFs.

## Validation

- All 843 mapped chapter URLs returned HTTP 200 with application/pdf from NCERT during the live link check. Results: [pdf-link-checks.json](pdf-link-checks.json). This verifies availability/content type, not the text of all 843 files.
- Official contents PDFs for the 90 selected books were downloaded, parsed and reviewed with manual corrections where extraction failed. Sources, title lists and book codes are recorded in [source-manifest.json](source-manifest.json), [reviewed-books.json](reviewed-books.json) and [cbse-2026-catalogue.json](cbse-2026-catalogue.json).
- Selected original chapter downloads were checked for PDF signature/completeness and title mapping, including primary maths, Grade 9 multipart maths, English prose/poetry, Hindi and Business Studies.
- Automated checks cover every class/subject route, legacy subject links, chapter and topic resource rendering, paired non-placeholder answers, Activity in eighth position, activity diagrams, PDF filename allowlisting, and isolation of other boards.
- Reader tests cover successful loading, network failure, HTML rejection, retry, close/cancellation, stale responses and cleanup. Existing class explorer, topic workspace, original reader and solution regression checks also passed.
- Browser automation was unavailable in this environment. No claim of a completed visual/mobile browser inspection is made. The updated local preview is opened for user review.

## Re-run

From the project directory:

~~~powershell
node scripts/verify-cbse-2026.cjs
node scripts/verify-reader-network.cjs
node --use-system-ca curriculum-audit/scripts/verify-official-pdf-links.cjs
node --use-system-ca preview-server.cjs
~~~

Preview: http://127.0.0.1:8091/#learn/cbse/1/cbse_math_1

Rebuild the catalogue from the saved source extraction with curriculum-audit/scripts/build-cbse-2026.cjs followed by curriculum-audit/scripts/finalize-cbse.cjs. Source metadata must be reviewed again when changing editions.

## Official references

- [CBSE 2026–27 curriculum](https://cbseacademic.nic.in/curriculum_2027.html)
- [NCERT textbook catalogue](https://ncert.nic.in/textbook.php)
- [NCERT advisory on new textbooks](https://www.ncert.nic.in/pdf/announcement/notices/Advisory_ncertbooks.pdf)
- Each course’s syllabus URL and each book’s original contents PDF are recorded in the catalogue JSON and linked in the website.

Downloaded research PDFs, extracted raw sources and inspection images stay local and are excluded from Git. The website links to official NCERT contents PDFs. A fresh checkout can run the saved application checks using the source manifest; reproducing the original extraction/rebuild requires downloading its research inputs again.
