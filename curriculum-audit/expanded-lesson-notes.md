# Expanded supplementary lesson notes

Updated 16 December 2026. The shared `lesson-notes.js` engine expands the Textbook tab, lesson reader and Olympiad concept explanation across all six curriculum catalogues. The original notes, curriculum context, PDF sources and exercise answers are preserved.

Each lesson adds learning goals, an explanatory subject/topic section, defined vocabulary, a worked example with reasoning, a second existing supporting example where available, a common mistake, an application task, a recap and two understanding checks with answers. Reader paragraphs and bullet lists use the same escaped formatter as the topic workspace.

There are 30 subject-foundation packs and 24 targeted concept explanations. A targeted explanation is selected only when its topic pattern and subject match and its minimum age/class gate allows it. Other entries clearly label the material as supporting subject foundations rather than a complete explanation of that particular set text, advanced topic or syllabus. The engine does not create plot details, quotations, publisher answers, textbooks or official assessment content. Senior courses still require their complete course-specific material; these notes are supplementary.

To maintain notes, edit the original explanations and matching rules in `lesson-notes.js`. Review a new match in its subject, grade and curriculum context. Reuse existing exercise examples only as supporting practice; do not present them as publisher exercise keys.

`node scripts/verify-lesson-notes.cjs` checks all 18,140 catalogue topics (843 course entries), including structure, vocabulary, examples, recap answers, no placeholder leakage, idempotence, subject/grade fixtures and unchanged exercise/PDF fields. Counts are catalogue entries, not unique published textbook chapters.

`node scripts/verify-lesson-notes-browser.cjs` checks visible notes in both the topic workspace and reader for CBSE, ICSE/ISC, State Board, IGCSE, IB and Olympiads, including semantic lists, mobile reader width and browser errors. Set `EDULEARN_URL` to verify the live deployment. Existing IB, CISCE, IGCSE and Olympiad catalogue checks were also run during development.


## Topic detail and diagram update — 16 December 2026

The engine now includes 32 additional focused lessons, for 56 concept rules in total. New lessons include four-step worked walkthroughs and conceptual explanations for angles, Pythagoras, trigonometric ratios, quadratics, index laws, sequences, sets, time, money, energy, reflection, sound, thermal transfer, respiration, digestion, inheritance, reactions, mole calculations, separation, programming loops/selection, databases, networks, machine learning, figurative language, summary writing, verb forms, weathering, climate, marketing, financial position and visual contrast.

Every catalogue topic receives at least two answered examples, guided reasoning and a local model diagram or concept map in both the Textbook tab and lesson reader. Olympiad concept explanations use the same renderer. Captions explain units, assumptions and omitted features; an expandable explanation describes how to read each model. Mobile diagrams scroll inside their own container without widening the page. SVGs contain accessible names and descriptions and use no remote images or publisher artwork.

This update does **not** establish comprehensive topic-specific explanations for all 18,140 topic entries. The audit records 2,878 matched-concept entries, including 1,228 with the new focused walkthroughs; the remaining 15,262 retain clearly labelled subject-foundation guides. These counts describe matching rules, not independent academic verification or complete syllabus coverage. Text-specific events and quotations have not been fabricated, and a generic map is not labelled as a diagram of an unavailable literary text. A complete per-topic textbook authoring and review effort remains outstanding.

Maintain focused content in `lesson-details.js`, legacy concepts and foundation guides in `lesson-notes.js`, and diagrams/captions in `lesson-diagrams.js`. Respect grade gates and subject matches. Pattern tests include negative cases for molecules versus moles, literary titles versus verb tense, speed of light versus reflection, and time-and-work problems versus clock reading. Do not broaden matching merely to increase reported coverage.

`scripts/verify-lesson-notes.cjs` now checks diagram metadata and captions for every topic, at least two examples, guided reasoning, fixture diagrams, negative matches, grade gates, idempotence and unchanged PDF/exercise fields. `scripts/verify-lesson-notes-browser.cjs` checks both rendered views across all six boards, expandable model explanations, mobile-contained horizontal scrolling and XML parsing of every new lesson diagram. IB and Olympiad full-catalogue regression checks also passed.
