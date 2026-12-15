# Additional CBSE subjects

Updated 16 December 2026 for the 2026–27 academic year.

All subjects explicitly requested by the owner are present across Classes 1–12. The catalogue now contains 235 class/subject entries: 64 existing core courses and 171 additions. Classes 11 and 12 each include all 42 skill choices listed on the current CBSE skill curriculum page. These are choices offered by schools, not a claim that every pupil must study every subject.

| Class | Available subjects |
| --- | ---: |
| 1 | 5 |
| 2 | 5 |
| 3 | 6 |
| 4 | 6 |
| 5 | 6 |
| 6 | 10 |
| 7 | 10 |
| 8 | 10 |
| 9 | 17 |
| 10 | 30 |
| 11 | 65 |
| 12 | 65 |

Subject search works in every class. Senior classes have Science, Commerce, Humanities, Additional electives and Skill subjects filters. Shared subjects appear in each applicable stream. Exact subject routes support numeric skill codes.

New NCERT reference books use reviewed published contents. 392 additional chapter PDF URLs returned HTTP 200 with PDF content type at the official NCERT source. The existing backend now allows these 392 files in addition to the original 843; new files are fetched and cached on demand. This is source-link verification, not a claim that every new file was already downloaded in full. Three Class 10 PE source URLs (jehp106, jehp108, jehp113) return HTML instead; their chapter entries remain, with an availability notice and no broken automatic PDF request.

For subjects without an attached original textbook, the website shows clearly labelled curriculum units or course requirements, not invented NCERT chapters. Primary Art/PE activities and middle-school Computer Education are identified as school learning sequences. Sanskrit language sections identify the school-dependent language choice and reading, writing, grammar and literature areas. Fine Arts groups alternative specialisations; the school decides which is offered. Most skill entries currently show their assessment components and official detailed syllabus rather than a fabricated textbook chapter list. Learning activities and practice remain supplementary, with solutions inside the website.

Sources: [CBSE academic curriculum](https://cbseacademic.nic.in/curriculum_2027.html), [CBSE skill curriculum](https://cbseacademic.nic.in/skill-education-curriculum.html), [CBSE skill books](https://cbseacademic.nic.in/skill-education-books.html), [NCERT textbook catalogue](https://ncert.nic.in/textbook.php). Exact syllabus URLs are stored per course and in extra-official-links.json and skill-source-index.json.

Validation: verify-additional-subjects.cjs checks 235 course routes, 1829 chapter/unit entries, 2659 topics, all requested subjects, all senior skill codes, original PDF guards, eight resource tabs, paired inline solutions, activity visuals and other-board isolation. verify-subject-filters.cjs checks search, combined filtering, no-results feedback and selection. Existing core reader/curriculum regressions also pass.
