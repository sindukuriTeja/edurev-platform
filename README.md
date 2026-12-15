# EduRev-like Education Platform

A comprehensive education platform with curriculum syllabus for multiple boards and programs.

## Features

- **Multiple Boards**: CBSE, ICSE, State Boards, Olympiads, and IB World School
- **Classes 1-12**: Complete syllabus coverage for all school classes
- **5 Olympiads**: IMO, ISO, IEO, IGKO, ICO with accurate SOF syllabus
- **IB Programmes**: PYP, MYP, and DP with official IB curriculum framework
- **Chapter-wise Syllabus**: Each subject has detailed chapters with topics and concepts
- **Interactive UI**: Class selection tabs, subject chips, and syllabus modal

## Curriculum Coverage

### NCERT/CBSE/State Boards (Classes 1-12)
- **64 subjects** covering Mathematics, English, Hindi, Science, Social Science, Physics, Chemistry, Biology, Business Studies, Accountancy, Geography, Computer Science, and EVS

### ICSE / ISC (Classes 1-12)
- **ICSE (Classes 1-10):** Mathematics, English Language, English Literature, Hindi, Science, History & Civics, Geography, Computer Applications — board-exam aligned syllabus
- **ISC (Classes 11-12):** Physics, Chemistry, Mathematics, Biology, Computer Science (Java/C++), Accountancy, Economics, Business Management, English — senior secondary streams

### Olympiads (SOF)
- **IMO** (International Mathematics Olympiad) - Classes 1-12
- **ISO** (International Science Olympiad) - Classes 1-12
- **IEO** (International English Olympiad) - Classes 1-12
- **IGKO** (International General Knowledge Olympiad) - Classes 1-10
- **ICO** (International Computer Science Olympiad) - Classes 1-10

### IB Programmes
- **PYP** (Primary Years Programme) - Classes 1-5 (7 subjects: Language, Mathematics, Science, Social Studies, Arts, PSPE, Technology)
- **MYP** (Middle Years Programme) - Classes 6-10 (8 subjects: Language & Literature, Language Acquisition, Individuals & Societies, Sciences, Mathematics, Arts, Physical & Health Education, Design)
- **DP** (Diploma Programme) - Classes 11-12 (6 subject groups + Core: Language A, Language B, Individuals & Societies, Sciences, Mathematics, The Arts, TOK/EE/CAS)

## Statistics

| Category | Subjects | Chapters |
|----------|----------|----------|
| NCERT/CBSE/State | 64 | 656 |
| ICSE / ISC | 81 | 744 |
| Olympiads | 56 | 448 |
| IB | 89 | 431 |
| **Total** | **290** | **2,279** |

## Files

- `index.html` - Main HTML page with platform layout
- `styles.css` - Platform styling
- `script.js` - Interactive functionality (class tabs, modals, syllabus rendering)
- `syllabus.js` - Class and subject data structure
- `syllabus-full.js` - Complete syllabus database with chapters, topics, and concepts

## Usage

1. Open `index.html` in a browser
2. Select a board tab (CBSE, ICSE, State Boards, Olympiads, or IB World School)
3. Click on a class card to view subjects
4. Click on a subject chip to see chapter-wise syllabus with topics and concepts
5. Click a chapter to expand its topics, then click a topic to view its **8 learning resources**:
   - 📚 **Textbook** — topic explanation and key concepts
   - ✍️ **Practice Questions** — 5 questions per topic
   - ✅ **Practice Solutions** — model answers
   - 📝 **Worksheet** — 10 questions per topic
   - 🔑 **Worksheet Solutions** — model answers
   - 🧠 **Quiz** — 5 interactive MCQs (click to check answers)
   - 📄 **Test** — chapter test paper outline
   - 🎯 **Activity** — topic practice with visual guides, examples, a timer, and progress tracking. Written responses without an answer key are not automatically graded.

## Resource System

Each topic in ICSE subjects generates a complete learning module with the 8 resource types above. Resources are generated dynamically using curriculum-aligned templates based on subject type (Math, Science, English, Hindi, Social, Computer). The `resources.js` file contains the generation engine with subject-specific templates.

**Coverage:** All 81 ICSE/ISC subjects × 741 chapters × 1,406 topics = full resource generation across the entire ICSE board.

## Preview Server

Run a local server to preview:
```bash
cd /opt/sandbox/workspace/edurev-platform
python3 -m http.server 8091
```
Then visit `http://127.0.0.1:8091/`

## License

This project is for educational purposes.


## CBSE 2026–27 catalogue update

Run `node --use-system-ca preview-server.cjs` from this directory, then open http://127.0.0.1:8091/. The local server enables original NCERT chapters in the website’s reader; the first request downloads the chapter. Requires Node.js and curl.exe on Windows.

See [curriculum-audit/REPORT.md](curriculum-audit/REPORT.md) for coverage, official sources, checks and content limitations. This is an available core-course catalogue; supplementary practice is not a complete NCERT answer key.


## GitHub Pages

The source repository remains private. Static website assets are deployed separately at https://sindukuriteja.github.io/edurev-platform-site/ from the public sindukuriTeja/edurev-platform-site repository.

Run `node scripts/build-pages.cjs` with no existing dist-pages directory to export the public assets. Research downloads, audit metadata, server code and source history are excluded. Publish the generated files to the deployment repository main branch; GitHub Pages builds from its root.

GitHub Pages now connects to the public textbook backend at https://edulearn-pdf-sindukuriteja.aivorah-7503.chatgpt.site. The reader automatically loads current NCERT chapter PDFs inside the website. Classes, topic resources, quizzes and activities run in the browser.


### In-site PDF reader update

Textbook actions now stay in the website. Attached PDF files are used before the local server. The live reader supports an individual PDF or a matching textbook folder, with no upload. The folder reader is tested against all 843 CBSE chapter filename mappings. This does not mean that all original books are publicly hosted: missing originals are clearly identified. Automatic originals for every visitor require publishable PDF files attached to the project.

Refresh an existing managed dist-pages export with `node scripts/build-pages.cjs`, then commit and push that deployment repository. Its .nojekyll marker identifies the managed output directory; the build never deletes its Git history.


## Hosted textbook backend

The owner confirmed permission to publicly host the NCERT PDFs on 15 December 2026. The read-only service uses the 843 verified chapter filenames, durable R2 caching, PDF signature/end-marker checks and resumable range downloads. The live GitHub Pages reader fetches the PDF as a browser-local blob and keeps chapter navigation and the PDF view in the same page. No visitor folder selection is needed for hosted originals.

All 64 current NCERT core courses are connected. Exact title matches also supply 123 reference chapters to older State-board entries; 48 older subject entries offer explicitly labelled current NCERT reference books when their exact edition is not attached. Other publishers’ catalogue pages are not treated as original PDFs. The prescribed books for non-NCERT boards still require their licensed source files.

Backend source and deployment identity are in `pdf-backend/`. Runtime secrets and source credentials are not stored in Git. Verify with `node scripts/verify-hosted-reader.cjs`; source and cache validation results are in `curriculum-audit/hosted-pdf-checks.json`.


## Complete requested CBSE subject selection

The 2026–27 catalogue now includes 235 class/subject entries, including every requested subject and the 42 listed senior skill choices. Search subjects within any class and filter Classes 11–12 by stream. Published NCERT contents, curriculum learning units, skill assessment components and school enrichment are labelled separately. Not every elective has an attached original textbook. See `curriculum-audit/ADDITIONAL-SUBJECTS-REPORT.md` for coverage and source limitations. Regenerate the extension with `node curriculum-audit/scripts/build-extra-subjects.cjs`; validate with `node scripts/verify-additional-subjects.cjs` and `node scripts/verify-subject-filters.cjs`.


## Physical Education content

All 12 CBSE PE courses now have 259 subtopics across 79 chapter/unit entries, with subject explanations, answered practice, worksheets, quizzes, worked topic-test answers and graded knowledge activities. Practical competence remains school-assessed. The original PDF mappings and their explicit availability limits remain. See `curriculum-audit/PHYSICAL-EDUCATION-REPORT.md`. Regenerate data with `node curriculum-audit/scripts/build-physical-education.cjs` and verify with `node scripts/verify-physical-education.cjs`.
