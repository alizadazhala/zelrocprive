# Service-first upload — 10 December 2026

Prepared 116 new/changed publishing files by comparing file contents against alizadazhala/zelrocprive at 7a3bd3e03082ea9f83dfe38dfd5e0ec662190b09. Nothing was pushed or published. Custom domain zelrocprive.com and Crisp ID are unchanged.

Fresh folder: UPLOAD-SERVICES-FIRST-10-DEC-2026. UPLOAD-LATEST-CHANGES contains the same files. Source files, internal corporate pricing, instructions, dependencies, banking details and an enclosing dist folder are not included.

## Upload below GitHub’s 100-file limit

Use SERVICES-FIRST-UPLOAD-BATCHES-10-DEC-2026:

- 01-UPLOAD-CONTENTS: 99 files.
- 02-UPLOAD-CONTENTS: 17 files.

1. Open https://github.com/alizadazhala/zelrocprive on the GitHub Pages publishing branch, at the repository ROOT.
2. Choose Add file → Upload files. In Finder, open the first batch folder and drag its CONTENTS into the upload area. Preserve assets and its subfolders. Do not upload the outer UPLOAD-SERVICES-FIRST, UPLOAD-LATEST-CHANGES, SERVICES-FIRST-UPLOAD-BATCHES, numbered batch folder, or dist folder itself.
3. Check the preview: planning-services.html belongs at the root; planning.js and privacy-controls.js belong inside assets. There must be no extra upload-wrapper folder and no assets/assets path. Commit.
4. Return to the repository ROOT and repeat the other batches in order. Let the final Pages deployment finish before judging the result, since intermediate commits can mix old/new versions.
5. Check /planning-services.html, /terms-and-conditions/, Cookie preferences, enquiry/chat and the unchanged About Us copy. Payments remain intentionally DISABLED, not broken: the VAT number, fixed product payment links, final dated PDFs, secure backend/email fulfilment and legal approval remain outstanding.

Read SERVICE-FIRST-UPDATE-10-DEC-2026.md for the file-by-file change list, tests and limitations. Read PLANNING-PAYMENTS-SETUP.md for payment activation requirements. Keep both source/setup documents outside this publishing upload.

Separate cleanup is required: uploading files does not remove the old storefront/catalog.json, stray upload-wrapper pages or duplicated old assets. SERVICES-FIRST-OBSOLETE-FILES-10-DEC-2026.txt lists review candidates; no deletion was performed automatically. Until old copies are removed, stale prices/content can remain accessible at those old URLs even though the current pages no longer show them.

The current manual bundle does not enable card collection, supplier sales, payment acceptance or automatic PDF/email delivery. Do not enable readiness flags as a substitute for the secure integration. No bank account details are included. Do not upload content/planning-services.json to the public site: its corporate minimum is private development configuration.
