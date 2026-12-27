import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Keep captures separate from the normal regression artifacts.
export default defineConfig({
  ...base,
  testDir: './tests/release',
  outputDir: './test-results/release',
  webServer: { ...base.webServer!, reuseExistingServer: false },
  reporter: 'list',
});
