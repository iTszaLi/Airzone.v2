import { site } from '../seo';
/** Search and AI answer crawlers are welcome. Training-only crawlers are also allowed for now; to opt out, set `training` to false (see docs/AI-SEARCH.md). */
const training = true;
export const GET = () => new Response([
  '# Pages carry their own index/noindex tag, so crawlers must be able to read them.',
  'User-agent: *', 'Allow: /', '',
  '# Search and answer crawlers, listed so nobody blocks them by accident',
  ...['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Applebot'].map(b => `User-agent: ${b}`), 'Allow: /', '',
  ...(training ? [] : [...['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'].map(b => `User-agent: ${b}`), 'Disallow: /', '']),
  `Sitemap: ${site.url}/sitemap.xml`, '',
].join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
