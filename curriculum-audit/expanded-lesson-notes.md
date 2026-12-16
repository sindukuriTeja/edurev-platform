# Expanded supplementary lesson notes

Updated 16 December 2026. The shared `lesson-notes.js` engine expands the Textbook tab, lesson reader and Olympiad concept explanation across all six curriculum catalogues. The original notes, curriculum context, PDF sources and exercise answers are preserved.

Each lesson adds learning goals, an explanatory subject/topic section, defined vocabulary, a worked example with reasoning, a second existing supporting example where available, a common mistake, an application task, a recap and two understanding checks with answers. Reader paragraphs and bullet lists use the same escaped formatter as the topic workspace.

There are 30 subject-foundation packs and 24 targeted concept explanations. A targeted explanation is selected only when its topic pattern and subject match and its minimum age/class gate allows it. Other entries clearly label the material as supporting subject foundations rather than a complete explanation of that particular set text, advanced topic or syllabus. The engine does not create plot details, quotations, publisher answers, textbooks or official assessment content. Senior courses still require their complete course-specific material; these notes are supplementary.

To maintain notes, edit the original explanations and matching rules in `lesson-notes.js`. Review a new match in its subject, grade and curriculum context. Reuse existing exercise examples only as supporting practice; do not present them as publisher exercise keys.

`node scripts/verify-lesson-notes.cjs` checks all 18,140 catalogue topics (843 course entries), including structure, vocabulary, examples, recap answers, no placeholder leakage, idempotence, subject/grade fixtures and unchanged exercise/PDF fields. Counts are catalogue entries, not unique published textbook chapters.

`node scripts/verify-lesson-notes-browser.cjs` checks visible notes in both the topic workspace and reader for CBSE, ICSE/ISC, State Board, IGCSE, IB and Olympiads, including semantic lists, mobile reader width and browser errors. Set `EDULEARN_URL` to verify the live deployment. Existing IB, CISCE, IGCSE and Olympiad catalogue checks were also run during development.
