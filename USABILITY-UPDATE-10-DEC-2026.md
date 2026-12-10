# Easier journeys — 10 December 2026

The main problem was unnecessary hand-offs between a collection, another detail page and a separate action, plus enquiry links hidden inside disclosures. This update keeps useful editorial depth but makes the next action available immediately.

## What changed

- All hotel enquiry buttons now sit outside the optional hotel details. A visitor can enquire with the property context without first opening a panel, across the destination chapters, hotel collection and business travel.
- All dining enquiry buttons now sit outside optional practical details. This applies to both the dining collection and individual destination chapters; practical information remains available in place.
- The service hub displays six services with prices, a direct contextual enquiry button and an optional inline inclusion/timing disclosure. It no longer requires a product-page visit before the enquiry. Because payments are still unconfigured, the primary action leads to a real enquiry, rather than an inactive checkout.
- Existing product pages and bookmarked URLs still work. They provide a clear route back to the service hub, plus direct enquiries instead of a required checkout hop. No payment-readiness flag or fee was changed.
- Destination search accepts a country, city or existing hotel name. Kind-of-stay filters and clear/reset controls work on the same page. Six varied starting points are shown initially; all matching results remain available through Show all, without another page.
- A matching hotel search shows the named hotel's existing recommendation and links straight to its card in the destination chapter. The enquiry carries that hotel name. Destination enquiries likewise carry the chosen place.
- The homepage's coast/city/winter paths now open the destination chooser with the appropriate filter already applied. Its existing look, imagery and slogan are preserved.
- Hotel collection shortcuts filter villas/groups or winter stays on that page, instead of routing through another overview page.
- Destination chapter navigation now includes dining and offers a direct contextual enquiry rather than scrolling to a second enquiry button.
- Business Travel is grouped under Our Services in the main menu, with its own visible service card, direct proposal action and optional business-travel ideas. The existing specialist guide and footer shortcut remain available.
- Duplicate internal links to older service/shop overviews now lead to one service hub. The navigation label is Our Services, with a corrected active-page state; Membership and Travel Notes remain directly discoverable.
- Membership now has a visible introduction-to-enquiry link before its optional detailed programme. Membership fees and benefits are unchanged.

## Source files

- scripts/journeys.mjs: shared canonical links, destination chooser, initial homepage filters, chapter enquiry shortcuts and local hotel-filter links.
- assets/journeys.js: local search/filter/reset/expand, hotel-specific result links and enquiry context, in-place stay shortcuts and bookmarked service disclosures.
- scripts/planning.mjs: six service cards with direct enquiries and inline supporting information; back links; corporate/dining enquiry types preserved.
- scripts/destination-guide.mjs: visible hotel actions and more useful chapter navigation.
- scripts/dining-guide.mjs: visible dining actions.
- scripts/membership.mjs: direct membership introduction link.
- scripts/build.mjs: applies shared journey improvements, canonical service navigation and updated script/style cache versions.
- partials/footer.html: shared journey script and clearer service label.
- assets/site.css: responsive chooser, inline details, readable/tappable direct actions and matching-property notes. Existing colour palette and font system preserved.
- scripts/check-journeys.py: dependency-free regression checks that essential actions remain outside disclosures and the direct service/chooser routes exist.
- scripts/audit-journeys-browser.py: browser layout, filter/search, direct enquiries and retained context.
- scripts/validate.py, package.json and .gitignore: include new controls/assets/checks in the existing build.

## Validation and limits

The full build/package validation passes for 223 HTML pages. Existing security, privacy, fees, membership, no-external-venue-links and unchanged About Us checks remain enabled. Core browser journeys are exercised at 320, 375, 390, 430 and 768px, 667×375 landscape and 1440px desktop using desktop Chrome viewport emulation, not physical devices. Representative screenshots are in output/usability-20261210. No real enquiries or chat messages were sent. No payment or automatic PDF/email fulfilment was enabled; the outstanding payment setup requirements from the previous update still apply.

No new venues, unsupported access claims, external links, third-party tracking or floating widgets were added. Nothing was published automatically. Publishing bundles contain only changed/new artifact files; source/setup instructions remain outside them.

Final artifact: 223 HTML pages and 9,112 checked local references. Changed-file upload: 116 files, compared by content against published commit 94f818f006a3ef955464df14e7b8cf50fad3afc5, split into 99 and 17 files. All upload hashes match dist.
