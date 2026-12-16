import fs from "fs";
import path from "path";
import { type Page } from "@playwright/test";
import { readEnvironments, type Site } from "./environments";

export const SITES: Site[] = ['medical', 'dental', 'vision'];
const DEFAULT_HOSTS: Record<Site, string> = { medical: 'askblue.fepblue.org', dental: 'askblue.bcbsfepdental.com', vision: 'askblue.bcbsfepvision.com' };

const hostOf = (u?: string) => { try { return new URL(u!).host; } catch { return ''; } };

/** Every host that belongs to a site, in any environment (public default, on-prem, AWS). */
export function siteHosts(): Record<Site, { all: Set<string>; onprem?: string; aws?: string }> {
  const envs = readEnvironments();
  const out = {} as Record<Site, { all: Set<string>; onprem?: string; aws?: string }>;
  for (const s of SITES) {
    const onprem = hostOf(envs[s]?.onprem), aws = hostOf(envs[s]?.aws);
    out[s] = { all: new Set([DEFAULT_HOSTS[s], onprem, aws].filter(Boolean)), onprem: onprem || undefined, aws: aws || undefined };
  }
  return out;
}

/** The AskBlue site a URL belongs to (any environment), if any. */
export function siteOfUrl(url: string): Site | undefined {
  const h = hostOf(url), hosts = siteHosts();
  return SITES.find(s => hosts[s].all.has(h));
}

/** Replaces an AskBlue host with {{site}} so on-prem and AWS inventories compare equal. Drops query strings and fragments. */
export function normalizeUrl(url: string): string {
  if (!/^https?:/i.test(url)) return url.split('?')[0];
  const u = new URL(url), site = siteOfUrl(url);
  const base = site ? `{{${site}}}` : u.origin;
  return `${base}${u.pathname}`.replace(/\/$/, '') || base;
}

export type LinkKind = 'anchor' | 'mailto' | 'tel' | 'pdf' | 'crossapp' | 'internal' | 'external';
/** `host` is the real host of the link (needed to check cross-app links per environment); it is NOT written to inventory files. */
export interface Link { where: string; name: string; kind: LinkKind; href: string; target: string; hasRel: boolean; host?: string }
export interface Img { where: string; src: string; alt: string; hasAlt: boolean; loaded: boolean }
export interface Inventory { page: string; title: string; h1: string; landmarks: string[]; images: Img[]; links: Link[]; /** own-site requests that failed and uncaught exceptions: known issues are baselined, only NEW ones fail */ requestFailures?: string[]; pageErrors?: string[] }

/**
 * Waits until the page stops changing: same <title>, headline and image states on consecutive polls (the app is a SPA that
 * re-renders and updates the title a beat after navigation). Images that never load stop blocking after ~1.5s of stability,
 * so a genuinely broken image is still reported rather than hanging the run.
 */
export async function settle(page: Page, timeoutMs = 8000) {
  const state = () => page.evaluate(() => JSON.stringify([document.title, document.querySelector('h1')?.textContent?.trim(), [...document.images].map(i => [i.currentSrc, i.complete && i.naturalWidth > 0])]));
  const start = Date.now();
  let last = await state(), stable = 0;
  while (Date.now() - start < timeoutMs) {
    await page.waitForTimeout(250);
    const now = await state();
    stable = now === last ? stable + 1 : 0;
    last = now;
    const allLoaded = !(JSON.parse(now)[2] as [string, boolean][]).some(([src, ok]) => !src || !ok);
    if (stable >= 2 && (allLoaded || stable >= 6)) return;
  }
}

/** Reads the header/nav, footer, image and link inventory of the current page. Query strings are never recorded. */
export async function collectInventory(page: Page, name: string): Promise<Inventory> {
  await settle(page);
  const raw = await page.evaluate(() => {
    const where = (e: Element) => e.closest('[role=contentinfo]') ? 'footer' : e.closest('[role=navigation],nav') ? 'nav' : 'body';
    const label = (e: Element) => ((e as HTMLElement).innerText || e.getAttribute('aria-label') || e.querySelector('img')?.alt || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    return {
      title: document.title,
      h1: document.querySelector('h1')?.textContent?.trim().replace(/\s+/g, ' ') ?? '',
      landmarks: [...document.querySelectorAll('header,nav,main,[role=banner],[role=navigation],[role=contentinfo],[role=main]')].map(e => e.tagName.toLowerCase() + (e.getAttribute('role') ? `[${e.getAttribute('role')}]` : '')),
      images: [...document.querySelectorAll('img')].map(i => ({ where: where(i), src: i.currentSrc, alt: i.alt, hasAlt: i.hasAttribute('alt'), loaded: i.complete && i.naturalWidth > 0 })),
      links: [...document.querySelectorAll('a[href]')].map(a => ({ where: where(a), name: label(a), href: a.getAttribute('href')!, abs: (a as HTMLAnchorElement).href, target: (a as HTMLAnchorElement).target, hasRel: !!(a as HTMLAnchorElement).rel })),
    };
  });
  const links: Link[] = raw.links.map(l => {
    const h = l.href;
    const kind: LinkKind = h.startsWith('mailto:') ? 'mailto' : h.startsWith('tel:') ? 'tel' : h.startsWith('#') || h.startsWith('javascript') || h === '' ? 'anchor'
      : /\.pdf($|\?)/i.test(h) ? 'pdf' : siteOfUrl(l.abs) ? (hostOf(l.abs) === new URL(page.url()).host ? 'internal' : 'crossapp') : 'external';
    return { where: l.where, name: l.name, kind, href: kind === 'anchor' ? h : kind === 'mailto' || kind === 'tel' ? h.split('?')[0] : normalizeUrl(l.abs), target: l.target, hasRel: l.hasRel, host: hostOf(l.abs) };
  });
  const images: Img[] = raw.images.map(i => ({ where: i.where, src: normalizeUrl(i.src).split('/').pop() ?? '', alt: i.alt, hasAlt: i.hasAlt, loaded: i.loaded }));
  return { page: name, title: raw.title, h1: raw.h1, landmarks: raw.landmarks, images, links };
}

const key = (parts: (string | undefined)[]) => parts.join(' | ');

/** Differences between a baseline inventory and the current one, as readable lines ([] = identical). */
export function diffInventory(base: Inventory, cur: Inventory, knownFailures: Set<string> = new Set()): string[] {
  const out: string[] = [];
  const cmpSet = (what: string, a: string[], b: string[]) => {
    const A = new Set(a), B = new Set(b);
    a.filter(x => !B.has(x)).forEach(x => out.push(`${what} missing now: ${x}`));
    b.filter(x => !A.has(x)).forEach(x => out.push(`${what} new: ${x}`));
  };
  if (base.title !== cur.title) out.push(`title changed: "${base.title}" -> "${cur.title}"`);
  if (base.h1 !== cur.h1) out.push(`h1 changed: "${base.h1}" -> "${cur.h1}"`);
  cmpSet('landmark', [...new Set(base.landmarks)].sort(), [...new Set(cur.landmarks)].sort());
  cmpSet('image', base.images.map(i => key([i.where, i.src, `alt=${i.alt}`])), cur.images.map(i => key([i.where, i.src, `alt=${i.alt}`])));
  cmpSet('link', base.links.map(l => key([l.where, l.kind, l.name, l.href, `target=${l.target}`])), cur.links.map(l => key([l.where, l.kind, l.name, l.href, `target=${l.target}`])));
  // One-way: a known failure that doesn't show up this time is not a regression (e.g. a lazily-requested font), a new one is.
  const known = new Set([...knownFailures, ...(base.requestFailures ?? []), ...(base.pageErrors ?? [])]);
  [...(cur.requestFailures ?? []), ...(cur.pageErrors ?? [])].filter(x => !known.has(x)).forEach(x => out.push(`NEW failure: ${x}`));
  return out;
}

/** Every failure recorded anywhere in the baseline set: a lazily-requested asset may only 404 on some pages, but it is a known issue. */
export function knownFailuresIn(dir: string): Set<string> {
  const out = new Set<string>();
  try { for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.inventory.json'))) { const i = readInventory(path.join(dir, f)); [...(i?.requestFailures ?? []), ...(i?.pageErrors ?? [])].forEach(x => out.add(x)); } } catch { /* no baseline yet */ }
  return out;
}
/** The inventory sits next to the screenshots, in the capture folder the run reads from or writes to. */
export const inventoryFile = (captureDir: string, name: string) => path.join(captureDir, `${name}.inventory.json`);
export const readInventory = (f: string): Inventory | undefined => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return undefined; } };
export function writeInventory(f: string, inv: Inventory) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(inv, (k, v) => (k === 'host' ? undefined : v), 2) + '\n'); }
