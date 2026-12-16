import { test, shoot, showOpenSeason, checkPage, waitForRates } from "../../../utils/baseline";
import { setSeason, type Season } from "../../../utils/flow";
import { toDentalSummary, type DentalPlan } from "../../../utils/flow.dental";

const seasons: Season[] = ['open', 'closed'];
const planLabel: Record<DentalPlan, string> = { standardOption: 'standard', highOption: 'high' };

test('Baseline - wizard pages', { tag: ['@Baseline', '@HeaderFooter', '@Images'] }, async ({ page }) => {
  await setSeason(page, 'closed');
  await toDentalSummary(page, 'standardOption', async name => {
    await shoot(page, `wizard-${name}`);
    await checkPage(page, `wizard-${name}`, { header: name === 'welcome' ? 'hero' : 'nav', links: name === 'welcome' });
  });
  await waitForRates(page);
});

for (const season of seasons) {
  for (const plan of ['standardOption', 'highOption'] as DentalPlan[]) {
    test(`Baseline - Summary ${planLabel[plan]} (${season} season)`, { tag: ['@Baseline', '@Summary', '@Links', '@Images', '@HeaderFooter'] }, async ({ page }) => {
      await setSeason(page, season);
      await toDentalSummary(page, plan);
      if (season === 'open') await showOpenSeason(page);
      await shoot(page, `summary-${planLabel[plan]}-${season}`);
      await checkPage(page, `summary-${planLabel[plan]}-${season}`, { header: 'nav', links: true });
    });
  }
}
