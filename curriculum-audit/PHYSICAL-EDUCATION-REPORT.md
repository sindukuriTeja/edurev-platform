# Physical Education correction

Updated 16 December 2026.

The previous PE entries largely exposed one topic per broad unit and the generic resource generator produced orientation questions about book names. The corrected PE module covers all 12 CBSE classes, preserving 79 chapter/unit entries and expanding them into 259 class-appropriate subtopics.

- Classes 1–2 retain clearly labelled school-designed movement activities.
- Classes 3–5 follow Khel Yoga chapter/skill groupings.
- Classes 6–8 follow Khel Yatra units, with specific sports, fitness and Yoga topics.
- Class 9 follows Khel Praveen reference contents, and links to the separate 2026–27 PE and Well-being syllabus: 20 marks theory, 80 practical.
- Class 10 retains Health and Physical Education reference contents and school internal assessment context.
- Classes 11–12 have the 10 units and grouped subtopics of elective Physical Education (048), with 70 marks theory and 30 practical.

Every selected topic has original supplementary explanations, practice questions and paired answers, worksheets and answers, a quiz, a topic test with a marking guide, and a knowledge activity with automatically checked choices plus an ungraded reflection. Answer options rotate without changing their keys. Sports, movement, Yoga, testing, psychology, event management and biomechanics use relevant content instead of book-title questions. Worked examples include knockout/league match counts, BMI/waist–hip arithmetic in an educational context, and F=ma. These materials are not official NCERT exercise solutions or a substitute for a complete original textbook.

Accessible local SVGs explain movement decisions, sport-object control, tournament brackets and mechanics. Knowledge scores do not claim to measure practical physical competence.

The existing 46 valid PE original-PDF mappings remain. Three known NCERT Class 10 PE chapter URLs return HTML instead of PDFs and remain clearly marked unavailable; they do not trigger broken automatic requests. Classes 11–12 use the official CBSE syllabus and website notes: no unrelated NCERT health book is mislabelled as the prescribed elective textbook. This update does not claim to supply a licensed publisher textbook for those classes.

Sources: [NCERT catalogue](https://ncert.nic.in/textbook.php), the published contents for ceky1, deky1, eeky1, feky1, geky1, heky1, iehp1 and jehp1; [Class 9 PE and Well-being](https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/PEWB_SecP1_2026-27.pdf); [Class 10 HPE](https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/HPE_SecP1_2026-27.pdf); [PE 048 XI–XII](https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/PhysicalEducation_SecP2_2026-27.pdf). Medical-context limits and factual checks use [CDC concussion guidance](https://www.cdc.gov/heads-up/response/index.html), [CDC child/teen BMI interpretation](https://www.cdc.gov/bmi/child-teen-calculator/) and [WADA current-rule information](https://www.wada-ama.org/en/prohibited-list).

Checks: node scripts/verify-physical-education.cjs; node scripts/verify-additional-subjects.cjs; existing reader and subject-filter regressions. The PE checks cover all 259 topics, notes, paired answers, shuffled quiz keys, activity answer keys, diagrams, assessment metadata, worked calculations and original-PDF guards.


Large-original PDF correction: a full-file test found feky103.pdf is 119,641,471 bytes and exceeded the old 80 MiB service limit. Source HEAD checks measured all 46 available PE files (2,281,587,183 bytes total); 18 exceed 32 MiB and several exceed 80 MiB. The largest is 252,881,118 bytes. The service now permits originals up to 512 MiB and offers a range-reader path that validates the signature and EOF using boundary bytes, serves native PDF ranges, caches small complete chunks in R2 and avoids whole-file buffering. Large originals open through the embedded native PDF reader after a lightweight HEAD preparation. They do not need a full Blob download in the page. These streamed originals depend on the NCERT origin for uncached ranges; they are not claimed to be fully pre-cached. Source sizes are in pe-pdf-sizes.json.

The final backend is saved version 11. All 46 source PDFs passed exact signature/EOF/size boundary checks independently; the service uses this verified catalogue to prepare those readers without a remote metadata probe. Every transfer is broken into bounded, cached ranges; larger requests and initial full-PDF requests stream through at most 2 MiB chunks. Reader URLs carry a release version to avoid stale edge failures from earlier deployments. The 119,641,471-byte Kho-Kho original now returns a valid 206 PDF range on the deployed service.

Final public verification: all 46 available PE originals returned HTTP 200 on reader preparation and HTTP 206 for a complete 65,536-byte prefix range, with the PDF signature and correct total file size. There were no failures. See pe-range-reader-checks.json. The final deployed backend is version 12, which also preserves fixed-length stream metadata for native PDF viewers. The earlier failed full-file check is retained as a before-fix diagnostic; it is superseded by the final range-reader checks.
