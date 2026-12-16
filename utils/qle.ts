import { expect, test, type Page, type Locator, type TestInfo } from "@playwright/test";
import { isOpenSeason } from "./flow";

export interface QleData {
  heading: string;
  benefedsName: string;
  benefedsHref: string;
  phoneHref: string;
  processName: string;
  processHref: string;
  cases: { name: string; status: string; sentence: string }[];
  ineligible: { status: string; message: string; linkName: string; linkHref: string };
}

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

export function qleCard(page: Page, data: QleData): Locator {
  return page.locator('div')
    .filter({ has: page.getByText(new RegExp(data.heading.replace('?', '\\?'), 'i')) })
    .filter({ hasText: 'Frequently Asked Questions' })
    .last();
}

export async function opensCorrectly(page: Page, link: Locator, href: string, info: TestInfo) {
  const [popup] = await Promise.all([page.context().waitForEvent('page'), link.click()]);
  await popup.waitForLoadState('domcontentloaded').catch(() => {});
  expect.soft(hostOf(popup.url()), `Link should open ${hostOf(href)}.`).toBe(hostOf(href));

  const response = await page.request.get(href, { timeout: 30000, maxRedirects: 5 }).catch(() => undefined);
  const status = response?.status();
  if (status === undefined) {
    info.annotations.push({ type: 'warning', description: `${href} could not be requested; it opened in the browser but its status was not confirmed.` });
  } else if (status === 403 || status === 429 || status === 999) {
    info.annotations.push({ type: 'warning', description: `${href} answered HTTP ${status} to the automated request (blocked); the link opened in the browser.` });
  } else {
    expect.soft(status, `${href} should respond without an error.`).toBeLessThan(400);
  }
  await popup.close();
}

export async function assertQleCard(page: Page, data: QleData, sentence: string, info: TestInfo) {
  const card = qleCard(page, data);
  if (!(await card.isVisible()) && isOpenSeason()) test.skip(true, 'The qualifying life event card is only shown outside Open Season.');
  await expect(card, 'The qualifying life event card should be shown.').toBeVisible();

  const text = (await card.innerText()).replace(/\s+/g, ' ');
  expect.soft(text, 'Card sentence').toContain(sentence);

  const benefeds = card.getByRole('link', { name: data.benefedsName, exact: true });
  await expect.soft(benefeds, 'BENEFEDS link address').toHaveAttribute('href', data.benefedsHref);
  await expect.soft(card.locator(`a[href="${data.phoneHref}"]`), 'BENEFEDS phone link').toBeVisible();
  const process = card.getByRole('link', { name: data.processName, exact: true });
  await expect.soft(process, `"${data.processName}" link address`).toHaveAttribute('href', data.processHref);

  await opensCorrectly(page, benefeds, data.benefedsHref, info);
  await opensCorrectly(page, process, data.processHref, info);
}

export async function assertNotEligible(page: Page, data: QleData, info: TestInfo, hidden: Locator[], next: Locator) {
  const text = (await page.locator('main, body').first().innerText()).replace(/\s+/g, ' ');
  expect.soft(text, 'Not-eligible message').toContain(data.ineligible.message);
  for (const l of hidden) await expect.soft(l, 'Questions after the employment status should be hidden.').toBeHidden();
  await expect.soft(next, 'There should be no Next button.').toBeHidden();
  expect.soft(await page.getByText(data.heading, { exact: false }).count(), 'No qualifying life event card on this page.').toBe(0);

  const link = page.getByRole('link', { name: data.ineligible.linkName, exact: true });
  await expect.soft(link, 'Learn-more link address').toHaveAttribute('href', data.ineligible.linkHref);
  await opensCorrectly(page, link, data.ineligible.linkHref, info);
}
