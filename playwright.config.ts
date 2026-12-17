import { defineConfig, devices } from '@playwright/test';
import { currentEnv, currentStage, resolveBaseUrl, type Site } from './utils/environments';
import { resolveCaptureFolder } from './utils/baseline-db';

if (process.argv.some(a => /baseline/.test(a))) process.env.PW_BASELINE_PROJECTS = '1';
const includeBaseline = !!process.env.PW_BASELINE_PROJECTS;
const capturing = process.env.BASELINE_MODE === 'capture' || !!process.env.BASELINE_NEW_CAPTURE
  || process.argv.some(a => a === '-u' || a === '--update-snapshots' || a.startsWith('--update-snapshots='));

const sharedProjectSettings = {
  headless: true,
  viewport: { width: 1500, height: 1200 },
  ignoreHTTPSErrors: true,
  trace: process.env.CI ? ('retain-on-failure' as const) : ('on' as const),
  screenshot: process.env.CI ? ('only-on-failure' as const) : ('on' as const),
  channel: 'chrome',
  video: 'off' as const,
};

const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

// All three baseline projects are defined on every run, so a tool with no URL must not stop the others.
const baselineUrl = (site: Site) => {
  try { return resolveBaseUrl(site); } catch { return `http://no-${currentStage()}-${currentEnv()}-url-for-${site}.invalid/`; }
};

export default defineConfig({
  updateSnapshots: capturing ? 'all' : 'none',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 3 : undefined,
  reporter: process.env.CI ? 'blob' : [['./utils/baseline-db-reporter.js'], ['html'], ['./utils/collapse-steps-reporter.js']],
  use: {
    trace: process.env.CI ? 'retain-on-failure' : 'on',
  },

  projects: [

    {
      name: 'medical',
      testDir: './tests/medical',
      use: {
        ...sharedProjectSettings,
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

    // Each tool runs at desktop size and at phone size. Both save into the same capture, the phone's under phone/.
    ...(includeBaseline ? (['medical', 'dental', 'vision'] as const) : []).flatMap(site => ([['', '', {}], ['-phone', '/phone', PHONE]] as const).map(([suffix, sub, screen]) => ({
      name: `baseline-${site}${suffix}`,
      testDir: './tests',
      timeout: 90_000,
      workers: 4,
      testMatch: [`baseline/${site}/**/*.spec.ts`, `${site}/logic.spec.ts`],
      snapshotPathTemplate: `baselines/baseline-${site}/${resolveCaptureFolder(__dirname, site, { capture: capturing })}${sub}/{arg}{ext}`,
      use: { ...sharedProjectSettings, ...screen, baseURL: baselineUrl(site) },
    }))),

  ],

});
