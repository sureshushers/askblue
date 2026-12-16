import { defineConfig, devices } from '@playwright/test';
import { resolveBaseUrl } from './utils/environments';
import { resolveCaptureFolder } from './utils/baseline-db';

/*
 * The baseline projects are opt-in so a plain `npx playwright test` (and CI's per-site matrix) stays the regression suite:
 * they load when --project names one, or when PW_BASELINE_PROJECTS=1 (the dashboard sets it to list/run them).
 * Set once here so worker processes, which don't see the CLI args, inherit it.
 */
if (process.argv.some(a => /baseline/.test(a))) process.env.PW_BASELINE_PROJECTS = '1';
const includeBaseline = !!process.env.PW_BASELINE_PROJECTS;
// A capture run (dashboard "Capture", or --update-snapshots) writes a NEW timestamped folder under baselines/baseline-<site>/;
// every other run compares against one (BASELINE_CAPTURE=<folder>, default: the newest On-Prem capture). See utils/baseline-db.js.
const capturing = process.env.BASELINE_MODE === 'capture' || !!process.env.BASELINE_NEW_CAPTURE
  || process.argv.some(a => a === '-u' || a === '--update-snapshots' || a.startsWith('--update-snapshots='));

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
/* Shared browser/runtime settings applied to every plan-finder project below. */
const sharedProjectSettings = {
  // Headless unless asked otherwise: the dashboard's Admin > Headless > Show browser passes --headed, which overrides this.
  headless: true,
  viewport: { width: 1500, height: 1200 },
  ignoreHTTPSErrors: true,
  // On CI, traces and screenshots only for failing tests - recording them for every test made
  // each CI run ~2.8 GB and filled the GitHub Actions artifact quota. Local runs (including
  // the local dashboard) keep them for every test; they only use local disk.
  trace: process.env.CI ? ('retain-on-failure' as const) : ('on' as const),
  screenshot: process.env.CI ? ('only-on-failure' as const) : ('on' as const),
  channel: 'chrome',
  video: 'off' as const,
};

export default defineConfig({
  /* Never write snapshots as a side effect of a normal run: a compare run (e.g. AWS) with no baseline must FAIL, not save its own
     screenshots as the baseline. Capture explicitly with --update-snapshots. (Only tests/baseline uses screenshots.) */
  updateSnapshots: capturing ? 'all' : 'none',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* No retries: a failure is reported on its first attempt, locally and on CI. */
  retries: 0,
  /* CI runs one job per site (medical, dental, vision), each with 3 workers - 9 tests at once. */
  workers: process.env.CI ? 3 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  /* CI runs tests in shards and merges the per-shard "blob" reports into one HTML report afterwards. */
  reporter: process.env.CI ? 'blob' : [['./utils/baseline-db-reporter.js'], ['html'], ['./utils/collapse-steps-reporter.js']],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Traces: every test locally, failing tests only on CI. See https://playwright.dev/docs/trace-viewer */
    trace: process.env.CI ? 'retain-on-failure' : 'on',
  },

  /*
   * Each plan finder (Medical, Dental, Vision) is an independent site with its own
   * page objects/fixtures/content data under tests/<plan>, pageobjects/<plan>, and
   * test-data/<plan>.content.json - but they share this one Playwright config/runner
   * setup. Run one in isolation with `npx playwright test --project=medical`
   * (or dental/vision once added); omit --project to run all of them.
   */
  projects: [

    {
      name: 'medical',
      testDir: './tests/medical',
      use: {
        ...sharedProjectSettings,
        /* Overridable so the test-automation-platform's exported config can point
           runs at a different environment without editing this file. Falls back to
           the old shared PLAYWRIGHT_BASE_URL var for compatibility, then the default. */
        baseURL: process.env.PLAYWRIGHT_MEDICAL_BASE_URL ?? process.env.PLAYWRIGHT_BASE_URL ?? 'https://askblue.fepblue.org/',
      },
    },

    {
      name: 'dental',
      testDir: './tests/dental',
      use: {
        ...sharedProjectSettings,
        baseURL: process.env.PLAYWRIGHT_DENTAL_BASE_URL ?? 'https://askblue.bcbsfepdental.com/',
      },
    },

    {
      name: 'vision',
      testDir: './tests/vision',
      use: {
        ...sharedProjectSettings,
        baseURL: process.env.PLAYWRIGHT_VISION_BASE_URL ?? 'https://askblue.bcbsfepvision.com/',
      },
    },

    // Baseline / AWS-migration projects. BASELINE_ENV=onprem|aws picks the URL from baseline/environments.json.
    // Snapshots are shared across environments: capture on-prem (a new dated capture each time), then run against aws to compare
    // against any earlier capture. Captures and comparisons are indexed in baselines/baselines.db.
    ...(includeBaseline ? (['medical', 'dental', 'vision'] as const) : []).map(site => ({
      name: `baseline-${site}`,
      // The screenshot/inventory baseline specs, plus this tool's recommendation-logic spec: post validation then also proves the
      // AWS site recommends the same plans. (Logic tests take no screenshots, so a capture run skips them.)
      testDir: './tests',
      testMatch: [`baseline/${site}/**/*.spec.ts`, `${site}/logic.spec.ts`],
      grepInvert: capturing ? /@RecommendationFlow/ : undefined,
      snapshotPathTemplate: `baselines/{projectName}/${resolveCaptureFolder(__dirname, site, { capture: capturing })}/{arg}{ext}`,
      use: { ...sharedProjectSettings, baseURL: resolveBaseUrl(site) },
    })),

    // {
    //   name: 'chromium',
    //   use: { ...devices['Desktop Chrome'] },
    // },

    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },

    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
