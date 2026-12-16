import { test, expect } from "@playwright/test";
import { toSummary, isOpenSeason, type Member } from "../../utils/flow";
import { ResultsPage } from "../../pageobjects/medical/results.page";
import agencies from "../../test-data/medical.agencies.json";
import rates from "../../test-data/medical.rates.json";

type Case = (typeof agencies.cases)[number];

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

for (const c of agencies.cases as Case[]) {
  test(`QLE - ${c.name}`, { tag: ['@QLE', '@Medical'] }, async ({ page }, info) => {
    const member = `${c.status}${c.program === 'fehb' ? 'Fehb' : 'Pshb'}` as Member;
    await toSummary(page, member, 'basicOption', undefined, c.agency ?? undefined);

    const results = new ResultsPage(page);
    const card = results.qleCard();
    if (!(await card.isVisible()) && isOpenSeason()) test.skip(true, 'The qualifying life event card is only shown outside Open Season.');
    await expect(card, 'The qualifying life event card should be shown.').toBeVisible();

    const text = await results.qleText();
    expect.soft(text, 'Card sentence').toContain(c.sentence);
    if (/federal employee ,/.test(text)) {
      info.annotations.push({ type: 'defect-candidate', description: `Card reads "federal employee ," - the agency is blank before the comma (${c.name}).` });
    }

    const code = (rates as any)[c.program].basicOption.selfAndOne.code;
    expect.soft(text, 'Recommended plan and enrollment code').toContain(`FEP Blue Basic ${code}`);

    if ('contact' in c && c.contact) {
      expect.soft(text, 'Retiree contact text').toContain(agencies.contactText);
      await expect.soft(card.locator(`a[href="${agencies.contactPhone}"]`), 'OPM phone link').toBeVisible();
      await expect.soft(card.locator(`a[href="${agencies.contactEmail}"]`), 'OPM email link').toBeVisible();
      return;
    }

    const link = card.getByRole('link', { name: c.linkName, exact: true });
    await expect(link, `"${c.linkName}" link should be shown.`).toBeVisible();
    await expect.soft(link, 'Link address').toHaveAttribute('href', c.href!);

    const [popup] = await Promise.all([page.context().waitForEvent('page'), link.click()]);
    await popup.waitForLoadState('domcontentloaded').catch(() => {});
    const landedHost = hostOf(popup.url());
    expect.soft(landedHost, `Link should open ${hostOf(c.href!)}.`).toBe(hostOf(c.href!));

    const response = await page.request.get(c.href!, { timeout: 30000, maxRedirects: 5 }).catch(() => undefined);
    const status = response?.status();
    if (status === undefined) {
      info.annotations.push({ type: 'warning', description: `${c.href} could not be requested; it opened in the browser but its status was not confirmed.` });
    } else if (status === 403 || status === 429 || status === 999) {
      info.annotations.push({ type: 'warning', description: `${c.href} answered HTTP ${status} to the automated request (blocked); the link opened in the browser.` });
    } else {
      expect.soft(status, `${c.href} should respond without an error.`).toBeLessThan(400);
    }
    await popup.close();
  });
}
