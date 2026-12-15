import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'pdf-engine.gate.ts',
  timeout: 120_000,
  workers: 1,
  outputDir: '../test-results/pdf-probe',
  use: { baseURL: 'http://127.0.0.1:5166' },
  projects: [{ name: 'chromium' }, { name: 'edge', use: { channel: 'msedge' } }],
  webServer: {
    command: 'node ../node_modules/vite/bin/vite.js .. --host 127.0.0.1 --port 5166 --strictPort',
    url: 'http://127.0.0.1:5166',
    stdout: 'pipe',
    reuseExistingServer: false,
  },
});
