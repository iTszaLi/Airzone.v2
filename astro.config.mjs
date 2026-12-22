import { defineConfig } from 'astro/config';
export default defineConfig({ site: 'https://airzonegroup.com', trailingSlash: 'never', build: { format: 'file', inlineStylesheets: 'never' }, devToolbar: { enabled: false } });
