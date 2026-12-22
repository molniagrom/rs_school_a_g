import { defineConfig } from '@playwright/test';
import base from './playwright.config';

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'https://android-biocomponents.vercel.app';
if (new URL(baseURL).protocol !== 'https:') throw new Error('Deployed checks require HTTPS');

export default defineConfig({
  ...base,
  webServer: undefined,
  use: { ...base.use, baseURL },
  outputDir: 'test-results-deployed',
  reporter: [['list'], ['html', { outputFolder: 'playwright-report-deployed', open: 'never' }]],
});
