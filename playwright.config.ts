import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: 'tests', testMatch: '*.spec.ts', timeout: 60_000, workers: 2, reporter: [['list'], ['json', { outputFile: 'test-results/report.json' }]],
  use: { baseURL: 'http://127.0.0.1:4330', channel: 'chrome', launchOptions: { args: ['--disable-3d-apis'] } },
  webServer: { command: 'node tests/serve.mjs', url: 'http://127.0.0.1:4330', env: { PORT: '4330' }, reuseExistingServer: true } });
