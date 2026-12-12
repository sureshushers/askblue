import { test, shoot, checkPage, waitForRates } from "../../../utils/baseline";
import { toSummary, setSeason, type Member, type Plan, type Season } from "../../../utils/flow";

/*
 * Medical baseline. Screenshots are per PLAN (not per member/non-member). Summary pages are captured for
 * Open and Closed Season (the browser clock is pinned, so any real day works) and for a retired Medicare member
 * (monthly rates + Medicare wording). Every captured page also gets header/footer/image/link checks and an
 * inventory file (baselines/<project>/<name>.inventory.json) that AWS runs are diffed against.
 * These specs record the app as it is; they do not assert against content.json.
 *
 *   capture on-prem:  BASELINE_ENV=onprem npx playwright test --project=baseline-medical --update-snapshots
 *   compare AWS:      BASELINE_ENV=aws    npx playwright test --project=baseline-medical
 */

const seasons: Season[] = ['open', 'closed'];
const planLabel: Record<Plan, string> = { standardOption: 'standard', basicOption: 'basic', focusOption: 'focus' };

test('Baseline - wizard pages', { tag: ['@Baseline', '@HeaderFooter', '@Images'] }, async ({ page }) => {
  await setSeason(page, 'closed');
  await toSummary(page, 'employedFehb', 'standardOption', async name => {
    await shoot(page, `wizard-${name}`);
    await checkPage(page, `wizard-${name}`, { header: name === 'welcome' ? 'hero' : name === 'intro' ? undefined : 'nav', links: name === 'welcome' });
  });
  await waitForRates(page); // the flow ends on the Summary; keeps the end-of-test screenshot from showing it mid-load
});

// Employed member: the three plans (Focus = "FBF" is only reachable without Medicare).
for (const season of seasons) {
  for (const plan of ['standardOption', 'basicOption', 'focusOption'] as Plan[]) {
    test(`Baseline - Summary ${planLabel[plan]} (${season} season)`, { tag: ['@Baseline', '@Summary', '@Links', '@Images', '@HeaderFooter'] }, async ({ page }) => {
      await setSeason(page, season);
      await toSummary(page, 'employedFehb', plan);
      await shoot(page, `summary-${planLabel[plan]}-${season}`);
      await checkPage(page, `summary-${planLabel[plan]}-${season}`, { header: 'nav', links: true });
    });
  }
}

// Retired + Medicare: Summary shows monthly rates and extra wording.
for (const season of seasons) {
  for (const plan of ['standardOption', 'basicOption'] as Plan[]) {
    test(`Baseline - Summary retired Medicare ${planLabel[plan]} (${season} season)`, { tag: ['@Baseline', '@Summary', '@RetiredMedicare', '@Links', '@Images', '@HeaderFooter'] }, async ({ page }) => {
      await setSeason(page, season);
      await toSummary(page, 'retiredFehb' as Member, plan);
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
