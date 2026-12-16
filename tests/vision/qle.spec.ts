import { test } from "@playwright/test";
import { toVisionSummary } from "../../utils/flow.vision";
import { assertQleCard, assertNotEligible, type QleData } from "../../utils/qle";
import { WelcomePage } from "../../pageobjects/vision/welcome.page";
import { AboutYouPage } from "../../pageobjects/vision/aboutyou.page";
import { resetSession } from "../../utils/design";
import data from "../../test-data/vision.qle.json";

for (const c of (data as QleData).cases) {
  test(`QLE - ${c.name}`, { tag: ['@QLE', '@Vision'] }, async ({ page }, info) => {
    await toVisionSummary(page, 'standardOption', undefined, async about => {
      await about.selectRadio(page.getByRole('radio', { name: c.status, exact: true }));

      await about.selectRadio(about.rdoSelfOnly);
    });
    await assertQleCard(page, data as QleData, c.sentence, info);
  });
}

test('QLE - None of the above is told they are not eligible', { tag: ['@QLE', '@Vision'] }, async ({ page }, info) => {
  const welcome = new WelcomePage(page);
  await welcome.__init__();
  await resetSession(page);
  await welcome.__init__();
  await welcome.navigateToNextPage(true);
  const about = new AboutYouPage(page);
  await about.selectRadio(page.getByRole('radio', { name: (data as QleData).ineligible.status, exact: true }));
  await assertNotEligible(page, data as QleData, info, [about.rdoSelfOnly], about.btnNext);
});
