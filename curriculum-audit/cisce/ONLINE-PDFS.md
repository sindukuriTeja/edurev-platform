# Real online textbook PDFs — 16 December 2026

Coverage: **65 real PDF documents**, consisting of **2 complete historical drama books** and **63 genuine public publisher/retailer previews**, linked to **266 topics across 67 of the 204 class/course entries**. This release does **not** supply full textbooks for every subject or topic. `pdf-availability.csv` lists every course and the actual linked-topic count.

## Complete books

The original scans are bundled unchanged under `textbooks/cisce/`, verified by SHA-256 and page count:

- Julius Caesar, 1910 Brainerd Kellogg edition: https://archive.org/details/shakespearesjul00kellgoog
- Shakespeare's Tragedy of Macbeth, 1903 W. J. Rolfe edition: https://archive.org/details/shakespearestra24rolfgoog

These historical public-domain editions contain the complete prescribed plays, with period editorial material. They are clearly labelled as historical reading editions; modern school annotations and pagination may differ. Actual PDF act openings were visually checked. Julius Caesar: I=50, II=72, III=96, IV=123, V=141. Macbeth: I=54, II=76, III=92, IV=114, V=137. Printed page numbers alone were insufficient because illustration plates change PDF offsets.

## Genuine student textbook previews

Source discovery covered Orient BlackSwan's official school catalogue, other official publishers and Kopykitab's public publisher-authorized previews. Examples:

- https://orientblackswan.com/ds/series/inspired-science.html
- https://orientblackswan.com/ds/series/inspired-maths.html
- https://orientblackswan.com/ds/series/inspired-history.html
- https://orientblackswan.com/ds/series/inspired-geography.html
- https://www.kopykitab.com/ICSE-Living-Science-Chemistry-For-Class-IX-by-Raymond-Fernandes
- https://www.kopykitab.com/ISC-Biotechnology-For-Class-XII-by-Tripathi-Saxena-Pandey

The public metadata records each exact source page, PDF URL, real byte count, hash, PDF page count and explicit topic/page mappings. Preview PDFs remain on their source host and are embedded directly in the in-site reader; the code does not bypass authentication, DRM, CORS or frame restrictions. The source responses had no frame-denial headers; actual publisher and retailer PDFs were checked in Chromium.

The previews are partial and some are earlier editions. They are labelled **Publisher sample PDF**, not full textbooks or guaranteed current school editions. New Buzzword and Anurag are supporting language readers; they are not represented as universally prescribed school books. Links are limited to relevant reading skills. Source-host availability may change.

## Exclusions and corrections

Some official catalogue buttons labelled PDF sample actually returned teacher manuals, unrelated General Knowledge worksheets or the wrong class labels. These were not accepted as student textbooks. Covers/content established the correct grade of the Social Studies previews (3–5 despite mislabeled catalogue levels). Front-matter-only previews were not linked to teaching topics. A Class 8 Biology ecosystem preview was correctly assigned to Ecosystems, not endocrine systems. The Class 9 Chemistry preview lacks the relative-atomic-mass section, so it is not linked to that topic. No unrelated NCERT book, syllabus PDF, synthetic fixture or generated lesson note was substituted for a real textbook.

## Validation

- `node scripts/verify-publisher-pdfs.cjs`: all 63 preview records, exact mappings, source hashes, both complete scans, sample/full-text distinction and availability report.
- `node scripts/verify-cisce.cjs`: all 204 courses and 5,461 topics, routes, tabs, answers and activities.
- `scripts/verify-real-pdf-browser.cjs`: actual Orient BlackSwan and Ratna Sagar preview PDFs plus the complete Macbeth scan display inside the website at the mapped page, without external tabs or page navigation. Screenshots were checked after PDF rendering.
- Existing reader-folder/network tests and the normal CISCE desktop/mobile browser regression pass.
- Static build includes only the two historical scans and site assets. Research copies, OCR and screenshots remain ignored.
