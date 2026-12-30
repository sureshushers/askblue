import { defineConfig, devices } from '@playwright/test';
import { currentEnv, currentStage, resolveBaseUrl, type Site } from './utils/environments';
import { resolveCaptureFolder, resolveMobileScreen } from './utils/baseline-db';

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

// The mobile screen size is chosen under Admin (BASELINE_MOBILE_SCREEN), 390x844 otherwise.
const mobile = (site: Site, folder: string) => {
  const [width, height] = resolveMobileScreen(__dirname, site, folder, { capture: capturing }).split('x').map(Number);
  return { viewport: { width, height }, isMobile: true, hasTouch: true };
};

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
  reporter: process.env.CI ? 'blob' : [['list', { printSteps: true }], ['./utils/baseline-db-reporter.js'], ['html'], ['./utils/collapse-steps-reporter.js']],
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

    // Each tool runs at desktop size and at phone size. Each size has its own captures; the phone's files sit under phone/.
    ...(includeBaseline ? (['medical', 'dental', 'vision'] as const) : []).flatMap(site => (['desktop', 'phone'] as const).map(device => {
      const folder = resolveCaptureFolder(__dirname, site, device, { capture: capturing });
      return {
        name: `baseline-${site}${device === 'phone' ? '-phone' : ''}`,
        testDir: './tests',
        timeout: 90_000,
        workers: 4,
        testMatch: [`baseline/${site}/**/*.spec.ts`, `${site}/logic.spec.ts`],
        snapshotPathTemplate: `baselines/baseline-${site}/${folder}${device === 'phone' ? '/phone' : ''}/{arg}{ext}`,
        use: { ...sharedProjectSettings, ...(device === 'phone' ? mobile(site, folder) : {}), baseURL: baselineUrl(site) },
      };
    })),

  ],

});
