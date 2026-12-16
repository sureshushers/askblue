import { test, shoot, showOpenSeason, checkPage, waitForRates } from "../../../utils/baseline";
import { toSummary, setSeason, type Member, type Plan, type Season } from "../../../utils/flow";

const seasons: Season[] = ['open', 'closed'];
const planLabel: Record<Plan, string> = { standardOption: 'standard', basicOption: 'basic', focusOption: 'focus' };

test('Baseline - wizard pages', { tag: ['@Baseline', '@HeaderFooter', '@Images'] }, async ({ page }) => {
  await setSeason(page, 'closed');
  await toSummary(page, 'employedFehb', 'standardOption', async name => {
    await shoot(page, `wizard-${name}`);
    await checkPage(page, `wizard-${name}`, { header: name === 'welcome' ? 'hero' : name === 'intro' ? undefined : 'nav', links: name === 'welcome' });
  });
  await waitForRates(page);
});

for (const season of seasons) {
  for (const plan of ['standardOption', 'basicOption', 'focusOption'] as Plan[]) {
    test(`Baseline - Summary ${planLabel[plan]} (${season} season)`, { tag: ['@Baseline', '@Summary', '@Links', '@Images', '@HeaderFooter'] }, async ({ page }) => {
      await setSeason(page, season);
      await toSummary(page, 'employedFehb', plan);
      if (season === 'open') await showOpenSeason(page);
      await shoot(page, `summary-${planLabel[plan]}-${season}`);
      await checkPage(page, `summary-${planLabel[plan]}-${season}`, { header: 'nav', links: true });
    });
  }
}

for (const season of seasons) {
  for (const plan of ['standardOption', 'basicOption'] as Plan[]) {
    test(`Baseline - Summary retired Medicare ${planLabel[plan]} (${season} season)`, { tag: ['@Baseline', '@Summary', '@RetiredMedicare', '@Links', '@Images', '@HeaderFooter'] }, async ({ page }) => {
      await setSeason(page, season);
      await toSummary(page, 'retiredFehb' as Member, plan);
      if (season === 'open') await showOpenSeason(page);
      await shoot(page, `summary-retired-medicare-${planLabel[plan]}-${season}`);
      await checkPage(page, `summary-retired-medicare-${planLabel[plan]}-${season}`, { header: 'nav', links: true });
    });
  }
}

test('Baseline - Summary Cost Options tab', { tag: ['@Baseline', '@Summary'] }, async ({ page }) => {
  await setSeason(page, 'closed');
  await toSummary(page, 'employedFehb', 'standardOption');
  await page.locator('.control-tab-wrapper .tab2').click();
  await shoot(page, 'summary-standard-cost-options-closed');
});
