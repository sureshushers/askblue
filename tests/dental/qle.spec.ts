import { test } from "@playwright/test";
import { toDentalSummary } from "../../utils/flow.dental";
import { assertQleCard, assertNotEligible, type QleData } from "../../utils/qle";
import { WelcomePage } from "../../pageobjects/dental/welcome.page";
import { AboutYouPage } from "../../pageobjects/dental/aboutyou.page";
import { resetSession } from "../../utils/design";
import data from "../../test-data/dental.qle.json";

for (const c of (data as QleData).cases) {
  test(`QLE - ${c.name}`, { tag: ['@QLE', '@Dental'] }, async ({ page }, info) => {
    await toDentalSummary(page, 'standardOption', undefined, async about => {
      await about.selectRadio(page.getByRole('radio', { name: c.status, exact: true }));
      await about.typeText(about.txtZipCode, '22202');
      await about.selectRadio(about.rdoSelfOnly);
    });
    await assertQleCard(page, data as QleData, c.sentence, info);
  });
}

test('QLE - None of the above is told they are not eligible', { tag: ['@QLE', '@Dental'] }, async ({ page }, info) => {
  const welcome = new WelcomePage(page);
  await welcome.__init__();
  await resetSession(page);
  await welcome.__init__();
  await welcome.navigateToNextPage(true);
  const about = new AboutYouPage(page);
  await about.selectRadio(page.getByRole('radio', { name: (data as QleData).ineligible.status, exact: true }));
  await assertNotEligible(page, data as QleData, info, [about.txtZipCode, about.rdoSelfOnly], about.btnNext);
});
