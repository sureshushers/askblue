import { expect, type Page } from "@playwright/test";
import content from "../test-data/dental.content.json";
import { WelcomePage } from "../pageobjects/dental/welcome.page";
import { AboutYouPage } from "../pageobjects/dental/aboutyou.page";
import { FutureNeedsPage } from "../pageobjects/dental/futureneeds.page";
import { DentalCostsPage } from "../pageobjects/dental/dentalcosts.page";
import { OrthodonticsPage } from "../pageobjects/dental/orthodontics.page";
import { resetSession } from "./design";

export type DentalPlan = 'standardOption' | 'highOption';
const ZIP_CODE = '22202'; // the repo's test ZIP (tests/dental/logic.spec.ts)

/**
 * Walks the Dental flow to the Summary as a federal employee, Self Only.
 * Standard = no triggers; High = "Periodontal / root canal services" on Future Needs (one isolated trigger, as in logic.spec.ts).
 * `onPage` is called on each page before it is answered.
 */
export async function toDentalSummary(page: Page, plan: DentalPlan, onPage?: (name: string) => Promise<void>) {
    const at = async (name: string) => { await onPage?.(name); };
    const welcome = new WelcomePage(page), aboutYou = new AboutYouPage(page), future = new FutureNeedsPage(page);
    const costs = new DentalCostsPage(page), ortho = new OrthodonticsPage(page);

    await welcome.__init__();
    await resetSession(page);
    await welcome.__init__();
    await at('welcome');
    await welcome.navigateToNextPage(true);
    await at('about-you');
    await aboutYou.answerAsFederalEmployeeSelfOnly(ZIP_CODE);
    await aboutYou.clickNext();
    await at('future-needs');
    await (plan === 'highOption' ? future.selectPeriodontalScaling() : future.selectNoneOfTheAbove());
    await future.clickNext();
    await at('dental-costs');
    await costs.selectRadio(costs.rdoLowerPremiumAnnualMax);
    await costs.selectHigherPremiumForUnexpectedNeeds(1);
    await costs.selectFlexibilityToSeeOutOfNetworkDentist(1);
    await costs.clickNext();
    await at('orthodontics');
    await ortho.selectRadio(ortho.rdoLowerLifetimeMax);
    await ortho.clickNext();
    await expect(page.locator('h1'), `Flow should recommend the ${plan === 'highOption' ? 'High' : 'Standard'} Option`)
        .toContainText(plan === 'highOption' ? content.recommendation.highOption : content.recommendation.standardOption);
}
