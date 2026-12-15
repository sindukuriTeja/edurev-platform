# EduLearn textbook backend

Read-only public PDF backend for the EduLearn GitHub Pages reader. The owner confirmed permission to publicly host the linked NCERT textbooks in this conversation on 15 December 2026.

Only filenames in catalogue.json are accepted. The upstream host is fixed to ncert.nic.in; there is no arbitrary URL proxy. Documents are streamed to R2 and checked for the PDF signature, ending marker and size before being served. Cached originals support byte ranges and HEAD. CORS allows the EduLearn GitHub Pages origin. Visitor endpoints are read-only. A separate owner-authenticated cache-seeding route requires PDF_UPLOAD_KEY, a server-side secret. The temporary upload key was removed after seeding, so uploads are disabled in the current deployment. No key is included in the frontend or repository.

Build with `node scripts/build.mjs`; test with `node scripts/test-worker.mjs`; validate with `node scripts/validate-artifact.mjs`.

The catalogue contains current 2026–27 NCERT originals. Publisher catalogue pages for other boards are not original PDFs and must not be substituted for books. Add other licensed originals only after checking their edition and mapping.


PE native-reader mode (`stream=1`) validates original PDF boundary bytes and supports bounded-memory byte ranges for files up to 512 MiB. Completed ranges up to 2 MiB are cached separately in R2; uncached ranges use the fixed NCERT origin. This avoids requiring a whole 120–253 MB file to download before page viewing begins. It does not claim that every large original is pre-cached in full. Test with `node scripts/test-large-reader.mjs`.
