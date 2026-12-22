import logistics from './services-logistics.json' with { type: 'json' };
import { travelPages } from './services-travel';
import type { Lang } from '../i18n';
export type Item = { title: string; text?: string; points?: string[] };
export type Section = { id: string; title: string; text?: string; note?: string } & ({ type: 'cards' | 'steps'; items: Item[] } | { type: 'list'; items: string[] } | { type: 'table'; head: string[]; rows: string[][] });
export type Copy = { name: string; title: string; lead: string; notice?: { title: string; text: string }; sections: Section[]; faqs: [string, string][]; seo: { title: string; description: string } };
/** `service` is the id (logistics) or English name (travel) of the matching form choice. `confirm` = not yet confirmed by the company, so kept out of search. */
export type ServicePage = { slug: string; photo: string; service: string; related: string[]; confirm?: boolean; en: Copy; ar: Copy };
export type Kind = 'logistics' | 'travel';
/** Logistics copy comes from the company's current website (see tools and docs); travel copy lives in services-travel.ts. */
export const servicePages: Record<Kind, ServicePage[]> = { logistics: logistics as unknown as ServicePage[], travel: travelPages };
export const pageName = (kind: Kind, slug: string, lang: Lang) => servicePages[kind].find(p => p.slug === slug)![lang].name;
/** Service pages behind each entry of the logistics list and the travel list. */
export const pagesFor: Record<string, string[]> = { 'customs-clearance': ['customs-clearance'], 'customs-documents': ['customs-documentation'], freight: ['air-freight', 'sea-freight'], gcc: ['gcc-transportation'], heavy: ['heavy-transport'], dayana: ['dayana-local-delivery'], warehousing: ['warehousing'], destuffing: ['container-destuffing'] };
export const travelPageAt = ['flights', 'holiday-packages', 'corporate-travel', 'umrah', 'visa-assistance'];
