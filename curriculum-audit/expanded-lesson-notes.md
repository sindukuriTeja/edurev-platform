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


## Further topic authoring and publishing recovery

Added 60 further original focused lessons in `lesson-details-extra.js`, raising the concept-rule total to 116. Coverage now records 4,305 matched-concept topic entries, including 2,620 detailed walkthrough entries, out of 18,140. The remaining 13,835 entries are still foundation guides; this is not a claim of completed topic-specific content. Both full-catalogue structure checks and the six-board browser checks passed.

New topics include mathematics, elementary computer use, computing algorithms, biology, physics, PE, arts, language skills, civics, geography, economics, design, media and the IB inquiry/core areas. Additional numerical and biological models are in `lesson-diagrams-extra.js`. A separate source selection is still needed for text-specific literature/language notes and school-selected senior options. No plots, quotations or publisher answers were fabricated.

Integrated social-science matching now recognizes geography/economics topics and chapter study-domain metadata. Astronomy preparation can resolve its supporting physics/mathematics concepts. Advanced informatics competition topics use the selected competition's readiness rather than assuming that an eligibility class is the instruction level; this is not a recommendation to teach those algorithms as a primary-class requirement.

Two legacy Pages deployments for revision a9c44a5 timed out in the publisher step after successful artifact builds. An explicit publishing workflow is maintained at `deployment/github-pages.yml` and exported to the public repository's `.github/workflows/pages.yml`; it supports pushes and manual dispatch, uses least-required Pages permissions, serializes deployment, and publishes only the public export checkout. Switching publishing source to GitHub Actions is part of recovering deployment. The documentation reference is https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages . Deployment outcome must be checked independently; a passing local check is not evidence of live publication.


## Source correction and introductory Biology batch

Reviewed the Class VI Biology tables on PDF pages 271–277 of the project's official UpperPrimary.pdf, including a rendered check of the cell table. The former extraction rectangle clipped the end of words and left continuation text as standalone topics. `cisce/topic-corrections.json` restates that source scope, removes two non-independent fragment entries and preserves meaningful qualifiers. The generator applies this correction reproducibly and preserves the corrected labels instead of truncating them at colons. Other course descriptors are unchanged.

`biology-lessons.js` adds ten introductory biological concept lessons, with explanations, vocabulary, worked reasoning, model diagrams and references. They address leaves, modifications, propagation, flowering, seeds, cells, ventilation, blood, disease classification and adaptation. Introductory rules are bounded to Classes 6–8; they are not relabelled as complete advanced Biology lessons. WHO references support the disease distinctions; the camel-hump correction references San Diego Zoo. These are school explanations, not clinical instructions.

The digestion preview was checked against its cached original pages. Only digestive topics are linked, with overview/organ content starting at PDF page 7 and chemical digestion at page 10. The unrelated heart-health link was removed. All 63 cached publisher preview hashes remain unchanged. There are 255 sample topic links plus 10 historical-text links.

The catalogue now has 18,138 topic entries after the two fragment removals. There are 4,360 matched-concept entries, including 2,686 detailed-walkthrough entries, and 13,778 foundation-only entries. The full requested remaining-topic authoring is **not complete**. All 46 Class VI Biology entries match a focused introductory lesson, which is matching coverage rather than independent academic certification. Whole-catalogue structure, CISCE regression, publisher page/source checks and six-curriculum local browser checks passed.


## Mathematics and physics authoring batch

Added 20 mathematics and 12 physics concept lessons, bringing the rule total to 158. Content is original, supplementary and bounded by subject/readiness. New mathematical examples include series, limits, dispersion, coordinate distances, roots, conics, counting and set operations. Physics examples specify assumptions and sign conventions for motion, gravitation, elasticity, fluids, calorimetry, thermodynamics, gases, oscillation, charge and capacitance.

`mathematics-diagrams.js` adds numerical conic models, a removable-limit gap, a symmetry diagram and a count-consistent inclusion–exclusion model. The conic/gallery diagrams were visually checked. Captions distinguish screen scales, geometric coordinates and schematic areas. A bar-graph label is deliberately not treated as a pictograph match.

The exact audit is 4,545 matched-concept entries and 13,593 remaining foundation entries. Matching is not independent certification of a full textbook lesson. This batch does not complete the user's entire remaining-topic authoring request. No foundation entries were marked complete simply to eliminate gaps. Prescribed-text details have not been fabricated.

Whole-catalogue checks and six-curriculum browser checks passed locally, including parsing each new diagram, reader parity and mobile scrolling. The original PDF mappings, practice solutions and worksheet answers are preserved.


## Chemistry authoring batch

Added 14 original focused chemistry lessons and nine local visual models. The new material covers ionic/covalent bonding, shapes, hybrid orbitals, equilibrium, buffers, redox, solubility, rate laws, Gibbs energy, concentration, composition, hydrocarbons and isomers. Worked numerical values are independently constructed examples, not publisher exercise keys. Bonding/solution/kinetic/thermodynamic reference links point to the relevant OpenStax Chemistry 2e sections; the notes do not present OpenStax as a prescribed coursebook for the curricula.

Models explicitly distinguish ionic arrays from molecules, shape sketches from full Lewis structures, equilibrium rates from amounts, and hypothetical solubility values from measurements of a named chemical. Rate-law axes use stated relative values. No laboratory procedures or full textbook PDFs were added.

The audit now has 4,679 matched-concept entries and 13,459 foundation-only entries. The full requested remaining-topic library is still unfinished. Matching is a content-routing measure, not an independent guarantee of comprehensive academic coverage. Generic notes were not relabelled as complete lessons.

The new molecular-structure match is checked explicitly to distinguish it from mole calculations. Low-grade buffer topics remain outside the senior lesson's readiness gate. Every catalogue topic and all new SVGs passed the local catalogue/browser tests. A final live test separately verifies the new chemistry pack is loaded.
