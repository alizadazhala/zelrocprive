# Services first — 10 December 2026

The homepage now leads with six planning/concierge services and their fees, before the destination collections. Each first-screen service choice jumps to that service on the same homepage. The same service cards are generated from the shared catalogue, so the homepage and service hub remain consistent.

## Changes

- Hero: retained Your Time. Our Priority., the existing coastal image and brand colours/fonts. Added a restrained six-choice service panel with clear fees. The main action is Choose your service; general enquiry and chat remain accessible.
- Homepage: all six detailed service cards immediately follow the hero, before travel inspiration, with point-by-point inclusions and contextual actions. Our Services now appears directly after Home in the main and phone menus.
- Product and service cards: practical inclusions are bullet points rather than long paragraphs. Each service has a relevant invitation to discuss another destination, specific experience, schedule, spontaneous request or different brief. The invitation is to explore possibilities personally, not an unconditional promise of availability or unlimited scope.
- Removed the Not included headings/blocks from service cards and individual product pages. Detailed supplier-cost exclusions are retained in the general Terms. The short explanation of our planning-only service and direct supplier payments remains clear before any payment, along with required agreements and statutory-rights wording.
- Unchanged: fees, corporate public Price on request, private corporate minimum, add-on-only concierge, supplier-contract model, About Us copy, existing venue content, Crisp Website ID and domain.

## Payment status

Payment and instant PDF/email fulfilment are still not connected. No Buy button has been enabled using the open-amount Revolut link. Configured services can present a direct secure-payment action when legal/VAT/fulfilment/API and correctly mapped links are ready; until then, the action is a genuine service enquiry. This visual update does not create a payment backend or claim an unverified sale.

## Files

- content/planning-services.json: service-specific inclusion points and personal-request notes; current terms version.
- scripts/planning.mjs: visible bullets/shared card markers, removal of public exclusion blocks, exclusions kept in Terms and payment-readiness checks.
- scripts/service-first.mjs: shared catalogue on the homepage, first-screen service choices, same-page anchors and removal of the former lower-priority service teaser.
- scripts/build.mjs: service-first homepage generation, service-first navigation order and refreshed style/script versions.
- assets/site.css: restrained navy/gold service chooser, readable prices, bullet points and responsive sizing.
- scripts/check-planning.mjs: homepage priority, six services, bullet inclusions and exclusions remaining in Terms.
- scripts/audit-service-first-browser.py: first-screen service visibility, responsive layout, same-page selection and retained enquiry context.
- Generated index.html, service/product/Terms pages, public planning-config.json and shared-navigation pages in dist.

## Validation

Full npm run package validation passes, including unchanged About Us, exact fees, privacy/Crisp, supplier roles, references and artifact security checks. Desktop Chrome viewport emulation covers 320, 375, 390, 430 and 768px, 667×375 landscape and 1440px desktop. All six quick service choices are visible on the first screen at the tested portrait phone sizes. Same-page navigation, visible inclusion lists and contextual enquiry opening/closing are checked. No real enquiries, chat messages or payments were sent. Screenshots are in output/service-first-20261210; this is not physical-device testing.

Publishing files are prepared separately from source/setup documents. Nothing is published automatically. Previous payment setup requirements remain documented in PLANNING-PAYMENTS-SETUP.md.

Final upload: 116 new/changed publishing files, compared by SHA-256 against 7a3bd3e03082ea9f83dfe38dfd5e0ec662190b09. Files match final dist hashes. On phones the six service choices are the primary actions; the duplicate general button is hidden. All choices were checked clear of the fixed contact bar at 320 and 390px.

## Worldwide enquiries clarification

All six services now explicitly welcome enquiries for any country, including destinations not represented in the Atlas. This appears in the homepage introduction, service cards, product pages and short enquiry introduction. The destination field accepts free text; when an Atlas search has no matching page, its enquiry link preserves the country typed. Ready-made PDFs remain specific editions, with other countries welcomed as enquiries rather than falsely promising an instant PDF for every country.
