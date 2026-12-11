import { test, shoot, checkPage } from "../../../utils/baseline";
import { setSeason, type Season } from "../../../utils/flow";
import { toVisionSummary, type VisionPlan } from "../../../utils/flow.vision";

/*
 * Vision baseline. Screenshots are per PLAN (Standard / High). The Summary is captured for Open and Closed Season
 * (browser clock pinned, so any real day works). Every captured page also gets header/footer/image/link checks and an
 * inventory file that AWS runs are diffed against. Records the app as it is; no content.json assertions.
 *
 *   capture on-prem:  BASELINE_ENV=onprem npx playwright test --project=baseline-vision --update-snapshots
 *   compare AWS:      BASELINE_ENV=aws    npx playwright test --project=baseline-vision
 */

const seasons: Season[] = ['open', 'closed'];
const planLabel: Record<VisionPlan, string> = { standardOption: 'standard', highOption: 'high' };

test('Baseline - wizard pages', { tag: ['@Baseline', '@HeaderFooter', '@Images'] }, async ({ page }) => {
  await setSeason(page, 'closed');
  await toVisionSummary(page, 'standardOption', async name => {
    await shoot(page, `wizard-${name}`);
    await checkPage(page, `wizard-${name}`, { header: name === 'welcome' ? 'hero' : 'nav', links: name === 'welcome' });
  });
});

for (const season of seasons) {
  for (const plan of ['standardOption', 'highOption'] as VisionPlan[]) {
    test(`Baseline - Summary ${planLabel[plan]} (${season} season)`, { tag: ['@Baseline', '@Summary', '@Links', '@Images', '@HeaderFooter'] }, async ({ page }) => {
      await setSeason(page, season);
      await toVisionSummary(page, plan);
      await shoot(page, `summary-${planLabel[plan]}-${season}`);
      await checkPage(page, `summary-${planLabel[plan]}-${season}`, { header: 'nav', links: true });
    });
  }
}
