# Airzone Group website, design 2

A second website design for Airzone Group (Riyadh, Saudi Arabia), made to show the manager beside the current site
(`iTszaLi/Airzone-Group`, live at airzone-group.vercel.app). Never change that repository from here.

The group has two businesses, and the site must always present both:
- **Airzone Logistics** (Airzone Logistics Services Est): customs, freight, road transport, storage. Blue world.
- **Airzone Travel & Tourism**: flights, hotels, holidays, Umrah, corporate travel. Orange world.

## Rules from the owner

- Same logos, phone numbers, WhatsApp numbers and emails as the current site. They live only in `src/data/contacts.ts`. Never change a phone or WhatsApp number. Exception made by the owner on 22 Dec 2026: 058 367 1739 is not used on this site; logistics uses only +966 50 226 0256.
- The look must be modern, cinematic and full of motion. The first version (white, flat, static) was rejected as "plain and old".
- The owner asked for the 40 animations listed in `docs/ANIMATIONS.md`. Keep them working, except the custom cursor, which the owner had removed.

## Accuracy

- Do not invent customer reviews, client logos, years of experience, awards, prices or licence numbers. None are confirmed.
- Do not claim "24/7", "our fleet", or live tracking. Counters show only facts already on the current site: 2 companies, 4 warehouse cities, 6 road countries, 9 vehicle types.
- Customs release and visa decisions belong to the authorities. Keep that wording.

## Stack

Astro 7 (static), plain CSS, TypeScript, GSAP (ScrollTrigger, SplitText, DrawSVG, MorphSVG, MotionPath), Three.js for the Earth. Node 22.12+.

- `npm install`, `npm run dev`, `npm run build` (output in `dist/`). No environment variables.
- `src/scripts/globe.ts` 3D Earth, routes, logo swoosh. `home.ts` homepage scenes. `motion.ts` site-wide motion. `site.ts` menus and forms.
- `src/styles/global.css` all styling. `src/data/` all wording for services, vehicles and trips.

## How things work

- The cargo note and boarding pass open WhatsApp or email with the details filled in. No database, nothing stored.
- Motion start states are set in JavaScript, never CSS, so pages still read if a script fails. Everything respects `prefers-reduced-motion`.
- Without WebGL the hero falls back to a Riyadh photo.
- The destinations row is pinned and moves sideways only from 901px wide; phones swipe it.

## Before a public launch

- Remove `noindex` in `src/layouts/Base.astro`.
- Add privacy and terms pages (a Saudi lawyer must approve them) and Arabic pages with right-to-left layout.
- Keep `/credits`: several photo licences require it. Earth images: NASA Earth Observatory (Blue Marble tiles by FreeTiler.com; night lights and clouds from NASA Visible Earth). `region.webp` is a sharper map of 14 to 82 E, 0 to 46 N used for the cargo close-up.
- Test on a real iPhone and Android phone and in Safari.
- `npm audit` reports moderate advisories in Astro's build tools (css-what). They are not in the published site.
