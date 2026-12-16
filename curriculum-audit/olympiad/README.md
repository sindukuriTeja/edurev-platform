# Olympiad catalogue review — 16 December 2026

The Olympiad overlay replaces the former five-exam template catalogue with 15 competition groups and 106 class-course entries, using organiser-linked syllabus outlines. Unit numbers organise the site; they are not claims about a publisher's textbook chapter sequence.

| Competition | Class catalogue |
| --- | --- |
| SOF IMO, ISO / former NSO, IEO | 1–12 |
| SOF IGKO, ICSO | 1–10 |
| SOF ISSO, IHO | 3–10 |
| SOF ICO — Commerce | 11–12 |
| IOQM | 8–12, additional eligibility conditions |
| NSEJS | 8–10, additional eligibility conditions |
| NSEP, NSEC, NSEB, NSEA | 10–12, additional eligibility conditions |
| IARCS ZIO / ZCO | School students up to Class 12, no lower age limit |

Class selection does not establish eligibility. The 2026/2026–27 rules, birth-date windows and organiser links are shown beside the syllabus. NSE and IOQM outlines are common examination syllabuses across the listed grades, not invented grade-specific courses. ZIO/ZCO is advanced algorithmic preparation even when selected from an early class.

## Organiser sources

- SOF current syllabus and class sample-paper pages: https://sofworld.org/. Exact class URLs are retained in every course. SOF's 2026–27 newsletter records the NSO → ISO rename: https://sofworld.org/download/file/fid/73415.
- IHO starts at Class 3: https://sofworld.org/iho/about-iho-exam/how-participate-sof-iho. Hindi foundation learning in Classes 1–2 is not misrepresented as an eligible SOF IHO course.
- National science and mathematics topic scope: https://olympiads.hbcse.tifr.res.in/syllabus/.
- Senior science eligibility: https://olympiads.hbcse.tifr.res.in/eligibility-of-science-olympiad/.
- NSEJS 2026 eligibility: https://iapt.manageexam.com/Student2026/Auth/Login.
- IOQM 2026 rules: https://ioqm.mtai.org.in/documents/elcrIOQM.pdf.
- Current HBCSE paper archive: https://olympiads.hbcse.tifr.res.in/past-papers-sample-questions/. The old `/subjects/mathematics/previous-question-papers-and-solutions/` URL returned 404 and is not used.
- IAPT official 2025 papers and final answer keys: https://iapt.org.in/nse-2025-26/.
- IARCS eligibility and language rules: https://www.iarcs.org.in/inoi/index.php.
- IARCS Basic Topics: https://www.iarcs.org.in/inoi/online-study-material/topics/.
- IARCS archive: https://www.iarcs.org.in/inoi/archives.php.

## Resource scope

Each topic has twelve tabs: syllabus, concepts, reasoning, practice, practice solutions, worksheet, worksheet solutions, quiz, mock test, previous-year papers, samples and detailed explanations. Other boards retain their established eight-tab workspace.

The 74 original lesson packs contain six independently authored questions apiece, with worked answers. They teach named foundation/supporting skills; they are not a complete publisher coursebook, comprehensive coverage of every fine-grained syllabus point, or an official exam solution manual. The selected syllabus topic and supporting lesson name are both visible. Short mixed-unit mocks are explicitly labelled original foundation practice, with their actual question count, one-point scoring and no negative marking; they do not claim to reproduce IOQM's integer-answer format or NSE's multi-answer sections. Official linked papers supply the actual examination format and difficulty.

SOF official samples are linked for all 74 SOF class courses. A free verified SOF past-paper archive was not identified; the previous-year tab states this instead of relabelling samples as past papers. Official answer keys are labelled answer keys; original worked explanations are not presented as explanations of an official paper. Original reasoning practice is supplementary where an exam has no separate reasoning section.

PDFs remain on organiser hosts. Compatible direct PDF links also open in the existing in-site PDF viewer. SOF's download endpoint sends an `attachment` response, so it is honestly offered as an official download. No textbook, paid paper or publisher workbook is downloaded and republished as part of this update.

Senior SOF ISO Mathematics/Biology options and SOF IMO Mathematics/Applied Mathematics alternatives are labelled. Senior IEO pages defer to the school-prescribed syllabus rather than listing detailed topics; those courses use the official section pattern, with this limitation stated.

## Rebuild and verification

Research HTML is kept in ignored `sources/`. `fetch-sof.py`, `fetch-national.py` and `fetch-samples.py` collect organiser pages; extracted text is ignored. `samples.json` stores class-specific public sample links. `scripts/build-olympiad-catalogue.py` builds the overlay from those reviewed inputs. Factual topic names are restructured; source prose and third-party exercises are not republished.

- `node scripts/verify-olympiads.cjs`: class ranges, source types, all topics, twelve tabs, options, answers, aliases and unrelated-textbook isolation.
- `node scripts/verify-olympiad-browser.cjs`: real Chromium navigation, filters, Hindi, Commerce, quiz scoring/reset, keyboard tabs, mobile overflow and in-site official PDF viewer.
- `python scripts/verify-olympiad-links.py`: checks HTTP responses and PDF signatures for every unique linked paper/key; saves `paper-link-verification.json`.
- Existing CBSE, CISCE and IGCSE regression checks retain their board-specific assertions. The CISCE isolation check no longer asserts that the intentionally replaced Olympiad catalogue is unchanged; Olympiad coverage now has its own exhaustive check.


## Complete-book reading update

Four complete publications are recorded in `olympiad-textbook-pdfs.js`, with book types clearly distinguished. No samples or syllabus PDFs are counted as textbooks.

- Antti Laaksonen, *Competitive Programmer’s Handbook*, draft 3 July 2018, 296 PDF pages. IARCS recommends the author’s free book at https://cses.fi/book/. All 13 IARCS Basic Topics have reviewed PDF sections, shared across the 12 eligible school-grade selections (156 topic links). The PDF remains at https://cses.fi/book/book.pdf; no redistribution licence is assumed.
- Ioana A. Zelko (compiler/editor), *IOAA Problem Book 2007–2026*, 982 PDF pages, publicly offered by IOAA at https://ioaastrophysics.org/resources/problems-from-past-ioaa. Five elementary-astronomy topics in each NSEA course have reviewed chapter links (15 topic links). This is a problem collection with available official solutions, not an NSEA theory textbook. Some original official solutions are unavailable, as the compiler explains. The complete PDF remains on IOAA’s CDN.
- HBCSE’s full *INPhO Theory Problems and Solutions 2006–2009* (98 PDF pages) and *INBO Theory Papers 2005–2007* (95 PDF pages) are official external sources for their corresponding senior competitions. Both responded with `X-Frame-Options: SAMEORIGIN` and contain all-rights-reserved notices. The site does not proxy, rehost or embed them. Their cards explain the limitation and link to HBCSE. The Biology book contains papers, not worked solutions.

The Chemistry download offered on the HBCSE book page is an OCSC sample-experiment collection, not the advertised complete textbook. It was inspected and is **not** counted or presented as a full textbook.

All 74 SOF class-course book-recommendation pages were checked. Their exact organiser URLs and HTTP results are in `book-source-links.json`; paid recommendations are not implied to be free PDFs. MTG’s eBook FAQ requires purchase and its terms do not provide public redistribution permission. No MTG/Paid SOF book is supplied. Buying a personal copy is not treated as a public website licence.

The book panel appears under Concept Explanations while preserving the twelve tabs. Unmatched topics explicitly say no verified embeddable full book is matched. A private-file reader option works without uploading the user’s PDF. Other boards retain their existing reader behaviour.

`node scripts/verify-olympiad-books.cjs` validates every topic’s mapped/unmapped state, all 171 links, source hashes, page bounds, blocked-host handling, class-specific source links and metadata rejection. `node scripts/verify-olympiad-book-browser.cjs` checks actual source-hosted PDF responses, exact page jumps, attribution, unavailable-book states and mobile reader size. Research PDFs, extracted text and screenshots remain ignored; none are copied into the public deployment.


### Additional mathematics search

The author’s current page, https://numbertheoryguy.com/publications/olympiad-number-theory-book/, still links the complete third edition of Justin Stevens’ *Olympiad Number Theory Through Challenging Problems* from December 2016. The actual PDF has 129 pages. This is distinct from the currently sold 307-page fourth edition and its free three-chapter sample. The old complete edition remains on the author-linked AoPS S3 path; it is embedded directly, not copied to this deployment. Five reviewed Number Theory topic sections are linked in each IOQM Class 8–12 selection (25 additional links).

Current total: five full publications in the manifest, three compatible with in-site reading, and 196 exact topic links. The other two remain external-only HBCSE books. The new textbook supplies the Number Theory unit; it does not imply coverage of IOQM Algebra, Geometry or Combinatorics, SOF workbooks, or primary classes. Those unmapped states remain explicit.

A further check of SOF/MTG and HBCSE official book sources did not locate authorised complete PDFs for all remaining subject/class combinations. MTG’s current terms at https://mtg.in/user-terms-conditions/ restrict private downloads and require permission for republication. No paid or unauthorised book copies were added. Source assessment is not a claim that no other authorised edition could ever be released.


### Complete Chemistry book on the departmental publisher host

The official Science Olympiad 2022–23 brochure explicitly links HBCSE Chemistry Education’s full *Experimental Problems in Chemistry (2003–2007)* at https://chem.hbcse.tifr.res.in/wp-content/uploads/2019/05/Experimental-problems-in-Chemistry-2003-2007.pdf. Unlike the 93-page sample-experiment file on the central Olympiad host, this is the complete 111-page published book with cover, rights page, second-edition 2012 attribution, contents and laboratory tasks from 2003–2007. It was downloaded only into ignored research storage for inspection. The departmental public PDF has no X-Frame-Options or frame-ancestors restriction, so the site embeds that exact owner-hosted URL. No restrictions on the other HBCSE host were removed or bypassed, and no PDF was rehosted.

The reviewed NSEC link is deliberately narrow: the reaction-rate/concentration topic in Chemical Kinetics, across Classes 10–12, opens the original laboratory task at PDF page 58. The lab task’s second-order treatment extends beyond NSEC’s zero/first-order integrated-rate scope; this is explicitly labelled advanced supervised laboratory preparation rather than a complete NSEC theory course. No match is inferred for the remaining kinetics topics or unrelated subjects. The full book is available as an accurately labelled additional problem-book resource throughout the NSEC course.

Totals: six complete publications listed; four support in-site reading; 199 reviewed topic links. The two central-host Physics/Biology books remain external-only. Official publisher checks still did not establish public full-PDF rights for all remaining SOF subject/class books. Oswaal’s FAQ explicitly says it does not provide book PDFs and its purchased eBooks cannot be downloaded/printed; SilverZone’s site directs book access through ordering/eBook products. Those products are not substituted for existing SOF courses.
