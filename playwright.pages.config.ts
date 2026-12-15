import { defineConfig } from '@playwright/test';
import config from './playwright.config';

export default defineConfig({
  ...config,
  testMatch: '**/pages-path.spec.ts',
  testIgnore: [],
  use: { ...config.use, baseURL: 'http://localhost:4174' },
  webServer: {
    command:
      'pnpm build --base=/rs_school_a_g/routing/ && pnpm preview --base=/rs_school_a_g/routing/ --port 4174 --strictPort',
    url: 'http://localhost:4174/rs_school_a_g/routing/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
