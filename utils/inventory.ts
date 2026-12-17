import fs from "fs";
import path from "path";
import { type Page } from "@playwright/test";
import { readEnvironments, type Site } from "./environments";

export const SITES: Site[] = ['medical', 'dental', 'vision'];
export const DEFAULT_HOSTS: Record<Site, string> = { medical: 'askblue.fepblue.org', dental: 'askblue.bcbsfepdental.com', vision: 'askblue.bcbsfepvision.com' };

const hostOf = (u?: string) => { try { return new URL(u!).host; } catch { return ''; } };

export function siteHosts(): Record<Site, { all: Set<string>; onprem?: string; aws?: string }> {
  const envs = readEnvironments();
  const out = {} as Record<Site, { all: Set<string>; onprem?: string; aws?: string }>;
  for (const s of SITES) {
    const onprem = hostOf(envs[s]?.onprem), aws = hostOf(envs[s]?.aws);
    out[s] = { all: new Set([DEFAULT_HOSTS[s], onprem, aws].filter(Boolean)), onprem: onprem || undefined, aws: aws || undefined };
  }
  return out;
}

export function siteOfUrl(url: string): Site | undefined {
  const h = hostOf(url), hosts = siteHosts();
  return SITES.find(s => hosts[s].all.has(h));
}

export function normalizeUrl(url: string): string {
  if (!/^https?:/i.test(url)) return url.split('?')[0];
  const u = new URL(url), site = siteOfUrl(url);
  const base = site ? `{{${site}}}` : u.origin;
  return `${base}${u.pathname}`.replace(/\/$/, '') || base;
}

export type LinkKind = 'anchor' | 'mailto' | 'tel' | 'pdf' | 'crossapp' | 'internal' | 'external';
export interface Link { where: string; name: string; kind: LinkKind; href: string; target: string; hasRel: boolean; host?: string }
export interface Img { where: string; src: string; alt: string; hasAlt: boolean; loaded: boolean }
export interface Inventory { page: string; title: string; h1: string; landmarks: string[]; images: Img[]; links: Link[]; cards?: string[]; menuReturns?: boolean; requestFailures?: string[]; pageErrors?: string[] }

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
      // On a phone "Your Responses" is a slider showing one card, so read what every card says.
      cards: [...document.querySelectorAll('.slick-slide:not(.slick-cloned)')].filter(s => [...s.querySelectorAll('a')].some(a => /^\s*Edit/.test(a.textContent ?? '')))
        .map(s => (s.textContent ?? '').trim().replace(/\s+/g, ' ')),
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
  return { page: name, title: raw.title, h1: raw.h1, landmarks: raw.landmarks, images, links, ...(raw.cards.length ? { cards: raw.cards } : {}) };
}

const key = (parts: (string | undefined)[]) => parts.join(' | ');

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
  cmpSet('response card', base.cards ?? [], cur.cards ?? []);
  const known = new Set([...knownFailures, ...(base.requestFailures ?? []), ...(base.pageErrors ?? [])]);
  [...(cur.requestFailures ?? []), ...(cur.pageErrors ?? [])].filter(x => !known.has(x) && !/^(\d{3}|FAILED) font /.test(x)) // fonts are noted in the report, not failed
    .forEach(x => out.push(`NEW failure: ${x}`));
  return out;
}

export function knownFailuresIn(dir: string): Set<string> {
  const out = new Set<string>();
  try { for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.inventory.json'))) { const i = readInventory(path.join(dir, f)); [...(i?.requestFailures ?? []), ...(i?.pageErrors ?? [])].forEach(x => out.add(x)); } } catch { }
  return out;
}
export const inventoryFile = (captureDir: string, name: string) => path.join(captureDir, `${name}.inventory.json`);
export const readInventory = (f: string): Inventory | undefined => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return undefined; } };
export function writeInventory(f: string, inv: Inventory) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(inv, (k, v) => (k === 'host' ? undefined : v), 2) + '\n'); }
