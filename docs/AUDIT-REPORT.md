# Airzone Group website, design 2: audit report

22 December 2026. Tested on a local copy that sends the same headers and redirects as Vercel. This audit lowers risk; it does not prove the site is completely secure.

**Launch recommendation: NOT READY FOR LAUNCH.** The code is ready to show the manager. A public launch waits on the business, legal and language approvals in section 7.

## 1. Security findings

| Finding | Severity | Where | Impact | What was done | Retest |
| --- | --- | --- | --- | --- | --- |
| No Content Security Policy | Medium | Hosting settings | An injected script would have run freely | Policy added; the one inline script is allowed by its fingerprint | Passed on every page; globe also ran under it |
| No protection against framing, content sniffing or insecure connections | Medium | Hosting settings | Clickjacking and downgrade risks | HSTS, `nosniff`, `SAMEORIGIN`, referrer, permissions and opener headers added | Passed |
| Four alerts in one build tool chain (`css-what`, through Astro) | Moderate (npm rating) | `package-lock.json` | Affects building only; not in the published pages | Left alone: npm's only fix forces a breaking change. Recheck on the next Astro update | Still open |
| Form fields accepted wrong emails, phones and dates | Low | `src/scripts/site.ts` | Bad enquiries, repeated sends | Checks, clear messages and double-send guard added | Passed |
| Link parameters can prefill forms | Info | `src/scripts/site.ts` | None found: values are set as text, never as HTML | Kept | Passed |
| Secrets in the code or its history | None found | Whole repository | n/a | n/a | Scan clean |

There is no login, database, payment, file upload or server code in this site, so attacks on those do not apply. Enquiries open the visitor's own WhatsApp or email.

## 2. Bugs fixed

| Bug | Where |
| --- | --- |
| Logistics pages became wider than the screen during the vehicle animation, at every size and in both languages | `global.css` |
| Chosen destination did not carry into the trip request | `Home.astro`, `site.ts` |
| Map lines crossed and names collided | `NetworkMap.astro`, `network.ts` |
| Browser errors on devices without 3D graphics | `home.ts` |
| Old addresses of the current site would have shown "not found" | `vercel.json` redirects |
| Shipment box read like live tracking | `Logistics.astro`: now says staff reply on WhatsApp |
| Service hover picture flew in from the top-left corner of the page | `motion.ts` |

## 3. Visual and responsive

Every page was checked for sideways overflow at 1920, 1600, 1440, 1366, 1024, 768, 430, 390, 375 and 360 pixels. The main pages were also checked with animations running. The ship and trailer are tested against every place name. Plane paths were calculated to stay clear of city names at five screen shapes.

Small leftovers: at 1440 and 1920 the trailer's image box touches the edge of the faded second headline for a moment.

## 4. Performance

Lighthouse, simulated phone, local server. Real results depend on hosting and network.

| Page | Score before | Score now | Main content before | Main content now |
| --- | --- | --- | --- | --- |
| Home | 58 | 93 | 10.1 s | 2.4 s |
| Travel | 86 | 93 | 4.0 s | 3.0 s |
| Logistics | 96 | 99 | not recorded | 1.2 s |
| Customs clearance | new page | 98 | new page | 2.3 s |
| Home, computer | not measured | 99 | not measured | 0.7 s |

## 5. SEO and technical

Done: 14 service pages in both languages, unique titles and descriptions, canonical and language links, sitemap, robots file, breadcrumbs, organisation data, a real 404 page, redirects from the current site's addresses.

Lighthouse SEO shows 69 because the whole site is deliberately hidden from Google (`noindex`) while it is a proposal. Turn it on in `src/data/site.json`: set `indexable` to `true` and `url` to the final address.

See KEYWORD-MAP.csv, LOCAL-SEO.md, AI-SEARCH.md, MEASUREMENT.md and CONTENT-ROADMAP.md.

## 6. Automated tests

`npm test`: **68 passed, 0 failed**. They cover accessibility rules (WCAG A and AA, by axe), overflow, links, phone numbers, headers, redirects, 404, titles, menus, forms, language switching, reduced motion and the map vehicles. Lighthouse accessibility: 100 on home, logistics and customs clearance; 96 on travel, where it measured text contrast during a fade.

Not tested: real iPhones and Android phones, Safari, screen readers used by a person, and actually sending a WhatsApp message or email.

## 7. Remaining risks: needs Airzone's confirmation

| Item | Who |
| --- | --- |
| Does Airzone hold a customs broker licence? If so, its number | Management |
| Addresses of the storage facilities in Riyadh, Dammam, Jeddah and Jubail, and any temperature ranges | Logistics |
| Which GCC road routes are actually run | Logistics |
| Authority to arrange Umrah and visa help, and the travel licence | Travel |
| CR and VAT numbers, office hours | Management |
| Written permission for the six photos supplied by chat (Turkey, Maldives, France, Malaysia, UK, and the container port, which also shows other companies' names: Maersk, MSC, Hanjin), and for the Eiffel Tower lit at night, whose lighting has its own rights | Management |
| Privacy notice and terms | Saudi lawyer |
| Arabic wording | Native reader |
| Real photos of Airzone trucks, stores and staff | Management |

## 8. Launch recommendation

**NOT READY FOR LAUNCH.** No critical or high technical problem is open. Before launch: get the approvals above, test on real phones and Safari, set the final address and switch on indexing.
