import { expect, type Page } from "@playwright/test";
import content from "../test-data/vision.content.json";
import { WelcomePage } from "../pageobjects/vision/welcome.page";
import { AboutYouPage } from "../pageobjects/vision/aboutyou.page";
import { FutureNeedsPage } from "../pageobjects/vision/futureneeds.page";
import { FramesAndLensesPage } from "../pageobjects/vision/framesandlenses.page";
import { ContactLensesPage } from "../pageobjects/vision/contactlenses.page";
import { VisionCostsPage } from "../pageobjects/vision/visioncosts.page";
import { resetSession } from "./design";

export type VisionPlan = 'standardOption' | 'highOption';

/**
 * Walks the Vision flow to the Summary as a federal employee, Self Only (pass `about` to answer About You differently).
 * Standard = no triggers; High = "Specialty contact lenses" on Future Needs (one isolated trigger, as in logic.spec.ts).
 */
export async function toVisionSummary(page: Page, plan: VisionPlan, onPage?: (name: string) => Promise<void>, about?: (aboutYou: AboutYouPage) => Promise<void>) {
    const at = async (name: string) => { await onPage?.(name); };
    const welcome = new WelcomePage(page), aboutYou = new AboutYouPage(page), future = new FutureNeedsPage(page);
    const frames = new FramesAndLensesPage(page), contacts = new ContactLensesPage(page), costs = new VisionCostsPage(page);

    await welcome.__init__();
    await resetSession(page);
    await welcome.__init__();
    await at('welcome');
    await welcome.navigateToNextPage(true);
    await at('about-you');
    await (about ? about(aboutYou) : aboutYou.answerAsFederalEmployeeSelfOnly());
    await aboutYou.clickNext();
    await at('future-needs');
    await (plan === 'highOption' ? future.selectSpecialtyContactLenses() : future.selectNoneOfTheAbove());
    await future.clickNext();
    await at('frames-and-lenses');
    await frames.selectRadio(frames.rdoFramesLowerPremiumLowerAllowance);
    await frames.selectRadio(frames.rdoSpecialtyLensHigherCopaysLowerPremium);
    await frames.clickNext();
    await at('contact-lenses');
    await contacts.selectRadio(contacts.rdoLowerAllowanceLowerPremium);
    await contacts.selectRadio(contacts.rdoNoCoverageLowerPremium);
    await contacts.clickNext();
    await at('vision-costs');
    await costs.selectHigherPremiumForUnexpectedNeeds(1);
    await costs.clickNext();
    await expect(page.locator('h1'), `Flow should recommend the ${plan === 'highOption' ? 'High' : 'Standard'} Option`)
        .toContainText(plan === 'highOption' ? content.recommendation.highOption : content.recommendation.standardOption);
}
