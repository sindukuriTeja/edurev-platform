# IB curriculum review — 16 December 2026

The site now provides all four IB programmes in the requested Class 1–12 navigation: PYP (1–5), MYP (6–10), and separate DP/CP pathways (11–12). These class mappings are website conventions, not universal IB placement rules.

There are 110 subject/group/core entries, 428 illustrative learning units and 1,325 topic entries. PYP has six subject areas plus a programme-of-inquiry entry. MYP has eight subject groups plus interdisciplinary learning and projects. DP has six groups and separate TOK, extended essay and CAS entries. CP has selected DP courses, career-related studies and its four core components.

## Scope

IB frameworks do not prescribe one universal grade-by-grade chapter list. Units and study notes here are original planning examples. Senior group pages introduce course choices; they are not complete individual DP subject syllabuses, assessment guides or school authorization. Schools must select courses, languages, SL/HL levels and the applicable assessment-year guides. MYP language acquisition phases are proficiency based. DP course options span a two-year programme; the site does not impose a universal annual teaching order.

The updated CP core uses language and cultural studies and community engagement, first teaching August 2025 and first assessment May 2027. CP requires at least two DP courses; DP TOK/EE/CAS are not automatically CP requirements. Career-related studies are school selected and must meet IB accreditation, assessment and quality-assurance criteria.

Practice questions, solutions, worksheets, quizzes and activities are original supplementary exercises. They are not official IB assessment tasks. No IB textbook or protected subject guide has been acquired or published in this update. The reader continues to support lesson notes and user-selected PDFs; NCERT textbooks are not substituted for IB resources.

## Official sources

- [PYP curriculum](https://www.ibo.org/programmes/primary-years-programme/curriculum/)
- [MYP curriculum](https://www.ibo.org/programmes/middle-years-programme/curriculum/)
- [DP curriculum](https://www.ibo.org/programmes/diploma-programme/curriculum/)
- [CP curriculum](https://www.ibo.org/programmes/career-related-programme/curriculum/)
- [Career-related studies](https://www.ibo.org/programmes/career-related-programme/curriculum/the-career-related-studies/)
- [CP core updates](https://www.ibo.org/university-admission/latest-curriculum-updates/cp-core-components-updates/)
- [CP core subject brief](https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/cp_core-brief_en.pdf)

Per-entry links point to the relevant official group/framework pages. The automated source-check log records HTTP 403 responses from IB's direct-request protection; these do not establish missing pages. Official framework pages were also reviewed through web browsing. Research HTML and browser screenshots stay outside the public deployment.

## Verification and maintenance

`node scripts/verify-ib.cjs` checks every topic, all four programme structures, current CP requirements, aliases, original solutions, quiz/activity answer keys, eight resource tabs, textbook isolation and other-board preservation.

`node scripts/verify-ib-browser.cjs` exercises PYP/MYP pages, senior DP/CP filters and automatic selection, solutions, quiz feedback, activity launch, browser errors and mobile width in Chromium. Set `EDULEARN_URL` to test the deployed Pages site.

`python scripts/build-ib-curriculum.py` regenerates the curriculum overlay. Edit the builder rather than the generated data. The resource engine is maintained in `ib-resources.js`.
