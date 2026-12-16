import fs from 'fs';
import path from 'path';

export type Site = 'medical' | 'dental' | 'vision';
export type BaselineEnv = 'onprem' | 'aws';
export type Stage = 'staging' | 'prod';

const CONFIG = path.resolve(__dirname, '..', 'baseline', 'environments.json');

const DEFAULTS: Record<Site, string> = {
  medical: 'https://askblue.fepblue.org/',
  dental: 'https://askblue.bcbsfepdental.com/',
  vision: 'https://askblue.bcbsfepvision.com/',
};

export const currentStage = (): Stage => (process.env.BASELINE_STAGE === 'staging' ? 'staging' : 'prod');

type Urls = Partial<Record<Site, Partial<Record<BaselineEnv, string>>>>;

// A file written before stages existed has the tools at the top level; those URLs are Production.
export function readEnvironments(stage: Stage = currentStage()): Urls {
  try {
    const saved = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
    if (saved.staging || saved.prod) return saved[stage] ?? {};
    return stage === 'prod' ? saved : {};
  } catch { return {}; }
}

export const currentEnv = (): BaselineEnv => (process.env.BASELINE_ENV === 'aws' ? 'aws' : 'onprem');

export function resolveBaseUrl(site: Site): string {
  const configured = process.env[`PLAYWRIGHT_${site.toUpperCase()}_BASE_URL`] ?? readEnvironments()[site]?.[currentEnv()];
  if (configured) return configured;
  // Staging never falls back to the public site, which would test Production under a staging label.
  if (currentEnv() === 'aws' || currentStage() === 'staging') throw new Error(`No ${currentStage()} ${currentEnv()} URL configured for ${site}. Set it in baseline/environments.json (or the dashboard's Environment URLs), or set PLAYWRIGHT_${site.toUpperCase()}_BASE_URL.`);
  return DEFAULTS[site];
}
