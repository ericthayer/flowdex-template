// @ts-check
import { defineConfig } from '@playwright/test';

// PW_CHROMIUM_PATH points at a Chromium build; PW_CHANNEL picks an installed browser (e.g. chrome).
const executablePath = process.env.PW_CHROMIUM_PATH;
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:4321',
    ...(executablePath ? { launchOptions: { executablePath } } : channel ? { channel } : {}),
  },
  webServer: {
    command: 'node scripts/build.mjs && node scripts/serve.mjs',
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: !process.env.CI,
  },
});
