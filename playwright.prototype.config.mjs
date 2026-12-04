import { defineConfig } from '@playwright/test';

const baseURL = process.env.CLEANLC_PROTOTYPE_URL || 'http://127.0.0.1:4177';
export default defineConfig({
  testDir: './prototype-tests',
  reporter: 'list',
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL || undefined, trace: 'retain-on-failure' },
  webServer: process.env.CLEANLC_PROTOTYPE_URL ? undefined : {
    command: 'npm run preview:prototype -- --host 127.0.0.1 --port 4177 --strictPort',
    url: baseURL,
  },
});
