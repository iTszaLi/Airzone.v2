# Airzone Group website, design 2

A second design for Airzone Group, Airzone Logistics and Airzone Travel & Tourism. It uses the same logos, contact details and
service facts as the current website (`iTszaLi/Airzone-Group`), with a new layout.

## Run it

```
npm install
npm run dev      # local preview
npm run build    # static site in dist/
```

Requires Node 22.12 or newer. On Vercel, import the repository and keep the default Astro settings. No environment variables are needed.

## Where things are

| To change | Edit |
| --- | --- |
| Phone, WhatsApp, email, office | `src/data/contacts.ts` |
| Logistics services, vehicles, questions | `src/data/logistics.ts` |
| Destinations, trips, travel services | `src/data/travel.ts` |
| Colours, type, layout | `src/styles/global.css` |
| Page content | `src/pages/` |

## Good to know

- The cargo note and boarding pass open WhatsApp or email with the details filled in. There is no database and nothing is stored.
- The shipment lookup sends a WhatsApp message to the logistics team. It is not live tracking.
- Every page has a `noindex` tag so this proposal does not compete with the current site. Remove it in `src/layouts/Base.astro` before launch.
- English only for now. There is no privacy notice or terms page yet.
- Animations are listed in `docs/ANIMATIONS.md`. Working rules for Claude Code are in `CLAUDE.md`.
- Photo licences require credit, so keep the `/credits` page.
