import fs from 'fs';
import path from 'path';

export type Site = 'medical' | 'dental' | 'vision';
export type BaselineEnv = 'onprem' | 'aws';

const CONFIG = path.resolve(__dirname, '..', 'baseline', 'environments.json');

const DEFAULTS: Record<Site, string> = {
  medical: 'https://askblue.fepblue.org/',
  dental: 'https://askblue.bcbsfepdental.com/',
  vision: 'https://askblue.bcbsfepvision.com/',
};

export function readEnvironments(): Partial<Record<Site, Partial<Record<BaselineEnv, string>>>> {
  try { return JSON.parse(fs.readFileSync(CONFIG, 'utf8')); } catch { return {}; }
}

export const currentEnv = (): BaselineEnv => (process.env.BASELINE_ENV === 'aws' ? 'aws' : 'onprem');

/**
 * Base URL for a site in the selected environment (BASELINE_ENV=onprem|aws, default onprem).
 * Precedence: PLAYWRIGHT_<SITE>_BASE_URL > baseline/environments.json > public default.
 */
export function resolveBaseUrl(site: Site): string {
  const configured = process.env[`PLAYWRIGHT_${site.toUpperCase()}_BASE_URL`] ?? readEnvironments()[site]?.[currentEnv()];
  if (configured) return configured;
  // Never fall back to the public site for an AWS run: it would silently "compare" the old site with itself.
  if (currentEnv() === 'aws') throw new Error(`No AWS URL configured for ${site}. Set it in baseline/environments.json (or the dashboard's Environment URLs), or set PLAYWRIGHT_${site.toUpperCase()}_BASE_URL.`);
  return DEFAULTS[site];
}
