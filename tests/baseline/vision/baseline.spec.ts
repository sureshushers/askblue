import { test, shoot, showOpenSeason, checkPage, waitForRates } from "../../../utils/baseline";
import { setSeason, type Season } from "../../../utils/flow";
import { toVisionSummary, type VisionPlan } from "../../../utils/flow.vision";
import { GOOD_NEWS_CASES, expectGoodNews } from "../../../utils/goodnews.vision";
import { ResultsPage } from "../../../pageobjects/vision/results.page";

const seasons: Season[] = ['open', 'closed'];
const planLabel: Record<VisionPlan, string> = { standardOption: 'standard', highOption: 'high' };

test('Baseline - wizard pages', { tag: ['@Baseline', '@HeaderFooter', '@Images'] }, async ({ page }) => {
  await setSeason(page, 'closed');
  await toVisionSummary(page, 'standardOption', async name => {
    await shoot(page, `wizard-${name}`);
    await checkPage(page, `wizard-${name}`, { header: name === 'welcome' ? 'hero' : 'nav', links: name === 'welcome' });
  });
  await waitForRates(page);
});

for (const season of seasons) {
  for (const plan of ['standardOption', 'highOption'] as VisionPlan[]) {
    test(`Baseline - Summary ${planLabel[plan]} (${season} season)`, { tag: ['@Baseline', '@Summary', '@Links', '@Images', '@HeaderFooter'] }, async ({ page }) => {
      await setSeason(page, season);
      await toVisionSummary(page, plan);
      if (season === 'open') await showOpenSeason(page);
      await shoot(page, `summary-${planLabel[plan]}-${season}`);
      await checkPage(page, `summary-${planLabel[plan]}-${season}`, { header: 'nav', links: true });
    });
  }
}

for (const season of seasons) {
  for (const { key, member, radio, offersDental, title } of GOOD_NEWS_CASES) {
    test(`Baseline - Good News ${member} ${title} (${season} season)`, { tag: ['@Baseline', '@Summary', '@Eligibility'] }, async ({ page }) => {
      await setSeason(page, season);
      await toVisionSummary(page, 'standardOption', undefined, async aboutYou => {
        await aboutYou.selectRadio(aboutYou[radio]);
        await aboutYou.selectRadio(aboutYou.rdoFamily);
      });
      await expectGoodNews(new ResultsPage(page), offersDental);
      if (season === 'open') await showOpenSeason(page);
      await shoot(page, `summary-${key}-${season}`);
      await checkPage(page, `summary-${key}-${season}`, { header: 'nav', links: true });
    });
  }
}
