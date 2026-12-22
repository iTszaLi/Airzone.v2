import { defineConfig } from 'astro/config';
import site from './src/data/site.json' with { type: 'json' };
export default defineConfig({ site: site.url, trailingSlash: 'never', build: { format: 'file', inlineStylesheets: 'never' }, devToolbar: { enabled: false } });
