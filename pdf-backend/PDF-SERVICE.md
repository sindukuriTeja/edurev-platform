# EduLearn textbook backend

Read-only public PDF backend for the EduLearn GitHub Pages reader. The owner confirmed permission to publicly host the linked NCERT textbooks in this conversation on 15 December 2026.

Only filenames in catalogue.json are accepted. The upstream host is fixed to ncert.nic.in; there is no arbitrary URL proxy. Documents are streamed to R2 and checked for the PDF signature, ending marker and size before being served. Cached originals support byte ranges and HEAD. CORS allows the EduLearn GitHub Pages origin. No uploads, credentials or user data are accepted.

Build with `node scripts/build.mjs`; test with `node scripts/test-worker.mjs`; validate with `node scripts/validate-artifact.mjs`.

The catalogue contains current 2026–27 NCERT originals. Publisher catalogue pages for other boards are not original PDFs and must not be substituted for books. Add other licensed originals only after checking their edition and mapping.
