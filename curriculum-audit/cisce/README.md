# CISCE curriculum update — 16 December 2026

The website now contains 204 class/course entries, 1,385 syllabus/framework units and 5,459 topic entries across Classes 1–12. Hindi is the second-language option; Sanskrit is the third-language option in VI–VIII and an optional classical-language course in IX–XII.

## Edition and scope

- Classes I–VIII follow the official primary/upper-primary frameworks. These are framework themes and skills, not universal publisher chapter lists. Schools select reading books and adapt activities. The framework is not mislabelled as a newly published annual textbook edition.
- Classes IX–XII use the latest published **examination 2028** documents. This is an explicit edition choice: students appearing in 2027 require their examination’s syllabus. A 2027 reference link is displayed; a separate 2027 course catalogue is not included in this release.
- Primary and upper-primary PE consists of clearly labelled school-designed learning units. IX–XII Health and Physical Education is the 2028 internal programme and is separate from the optional Physical Education examination course.
- ISC Business Studies (857) is the renamed Commerce course for 2028. Entrepreneurship (859) is separate. A duplicate obsolete Business Studies (859) course is not created.
- English and Hindi reading titles are separated by class. Book alternatives and Music options are labelled as choices, not all compulsory together. English language paper components, including ISC proposal writing, are included.
- The site organises published syllabus units and themes. The official documents remain authoritative for detailed limits, exceptions, practical work, assessment, combinations and revisions.

## Sources

Official framework PDFs were downloaded and examined from:

- https://cisce.org/wp-content/uploads/2025/03/PrimaryCurriculum.pdf
- https://cisce.org/wp-content/uploads/2025/03/UpperPrimary.pdf
- https://cisce.org/wp-content/uploads/2025/03/5.-Sanskrit-V-VIII1.pdf
- https://cisce.org/wp-content/uploads/2026/04/33.-Appendix-I-List-of-Prescribed-Textbooks.pdf
- https://cisce.org/wp-content/uploads/2026/04/40.-Appendix-I-List-of-Prescribed-Textbooks.pdf
- https://cisce.org/wp-content/uploads/2026/08/Circular-for-Bifurcation-of-Indian-Languages.pdf

2027 and 2028 examination documents were researched through the AglaSem document archive. Covers, examination years and separate IX/X/XI/XII portions were checked. `all-exam-source-manifest.json` records 318 document references, of which 314 have a matching examination-year cover; four unmatched circular/French records are excluded from generated course inputs. Official landing pages returned HTTP 403 to the research client; this is recorded in `official-document-links.json`. It is not treated as successful retrieval. The site provides both official references and the specific archived examination document used for a course.

## Content and textbooks

The new resource generator supplies original supporting-skills notes, worked examples, paired practice/worksheet answers, quizzes and scored activities inside the site. These are **supplementary**, not complete publisher lessons, official examination papers or publisher exercise answer keys. They are labelled accordingly.

No CISCE/publisher textbook PDFs or full source documents are republished. Raw research downloads, extracted text and screenshots are ignored by Git and excluded from the public build. CISCE courses cannot accidentally resolve to the NCERT PDF backend. Existing personal PDF/folder import remains available in the in-site reader. Existing CBSE original-PDF hosting and reading are preserved.

## Validation

`node scripts/verify-cisce.cjs` checks every requested subject, all generated topics, class-specific fixtures, direct/legacy routes, stream/search filters, eight resource tabs with Activity last, paired in-page answers, rotated quiz keys, activity answer options, SVG illustrations, PDF isolation and preservation of other boards. Existing CBSE, additional-subject, PE and reader checks were also run.

An installed Chromium runner exercised real navigation, filters, answer tabs, quiz feedback, an activity answer and score, reader notes, primary English and phone layouts. A phone navigation overflow found in this test was corrected. Browser screenshots stay in the ignored research folder.

## Maintenance

The parsers in `scripts/parse-cisce-frameworks.py` and `scripts/parse-cisce-exam-outline.py` read locally downloaded research files. `scripts/build-cisce.py` builds the runtime catalogue from their outputs and the explicit corrections/options in that script. Generated unit headings and selected topic descriptors are an index to the syllabus, not a substitute for its full text. Re-run the catalogue and browser checks after a future source revision.

Class VI Biology extraction corrections and the digestion preview remapping are documented in `topic-corrections.json` and `../expanded-lesson-notes.md`.
