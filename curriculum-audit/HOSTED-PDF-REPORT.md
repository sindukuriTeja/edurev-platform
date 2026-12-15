# Hosted textbook PDF verification

Completed on 15 December 2026.

- Website: https://sindukuriteja.github.io/edurev-platform-site/
- PDF backend: https://edulearn-pdf-sindukuriteja.aivorah-7503.chatgpt.site
- Sites project: appgprj_6b214e2e7bd48191a7a4f08b8e40c824
- Saved backend version: 7; environment revision: 2; public read access.
- All **843** current NCERT chapter files returned HTTP 200, application/pdf and the expected CORS origin in an anonymous public check.
- Total verified PDF bytes: **3598540145**. Each stored file is checked for its PDF signature and ending marker before being served.
- Coverage: all **64** current core NCERT courses in the website’s 2026–27 CBSE catalogue.
- Older State-board entries have **123** exact-title NCERT reference chapter mappings. **48** older subject entries offer an explicitly labelled current NCERT reference book when their exact edition is not attached. This does not make a reference book the prescribed textbook for a named State board.
- The site owner confirmed permission to publicly host the linked NCERT PDFs in this conversation. The service accepts only the verified filename allowlist and uses persistent R2 storage.
- The remaining interrupted large originals were downloaded completely through the local source server and seeded through a secret-protected upload route. All seed transfers completed. The temporary upload key was removed afterward; it is not in Git or frontend JavaScript.
- Current NCERT PDFs load automatically into the existing in-page PDF reader. Visitors do not need to pick a local folder or navigate to another site.
- The local preview uses its own /api/ncert-pdf endpoint; GitHub Pages uses the hosted backend. Both paths have regression checks.
- Byte ranges, HEAD, CORS, invalid-file rejection, HTML rejection, PDF completeness, request cancellation, source-file priority and multipart recovery have automated checks.
- The live homepage, all linked scripts/styles, 60 class routes, eight learning-resource tabs, and an actual complete PDF download through the deployed frontend’s service URL were checked.

The exact original textbooks for other publishers/boards are not included merely because the site lists a publisher catalogue URL. Those entries retain clearly identified reference or missing-file states and need their licensed PDFs. No unrelated document is labelled as an original textbook.

Per-file results: [hosted-pdf-checks.json](hosted-pdf-checks.json). Cache-seeding results: [hosted-pdf-seed-checks.json](hosted-pdf-seed-checks.json).

Checks can be rerun with node scripts/verify-hosted-reader.cjs, node scripts/verify-reader-network.cjs, node scripts/verify-reader-folder.cjs and node scripts/verify-cbse-2026.cjs. A visual browser inspection was not available in this environment; the PDF viewer layout is the existing native browser reader shown by the user.
