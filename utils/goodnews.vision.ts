import { expect } from "@playwright/test";
import type { ResultsPage } from "../pageobjects/vision/results.page";
import { waitForRates } from "./baseline";

/**
 * "Good News!" cross-sell eligibility by the About You answer, shared by the functional and baseline suites:
 *   - retired uniformed service member: Dental card only
 *   - spouse of an active duty service member: no Good News section at all
 */
export const GOOD_NEWS_CASES = [
    { key: 'retired-uniformed', member: 'retired uniformed service member', radio: 'rdoRetiredUniformedServiceMember', offersDental: true, title: 'recommends only the Dental Plan Finder' },
    { key: 'active-duty-spouse', member: 'spouse of an active duty service member', radio: 'rdoSpouseOfActiveDutyServiceMember', offersDental: false, title: 'shows no Good News section' },
] as const;

export type GoodNewsCase = (typeof GOOD_NEWS_CASES)[number];

export async function expectGoodNews(resultsPage: ResultsPage, offersDental: boolean) {
    // Wait for the whole Summary first, so an absent card can't pass just because the page is still loading.
    await expect(resultsPage.responseTile('About You'), 'Summary should show the About You answers.').toBeVisible();
    await waitForRates(resultsPage.page);

    await expect.soft(resultsPage.lnkFindAMedicalPlan, 'No Medical Plan card for this member.').toHaveCount(0);
    if (offersDental) {
        await expect.soft(resultsPage.txtGoodNewsHeading, 'Good News section should be shown.').toBeVisible();
        await expect.soft(resultsPage.goodNewsBox('Dental').first(), 'Dental card copy.').toContainText('supplemental dental coverage');
        await expect.soft(resultsPage.lnkFindADentalPlan, 'Find a Dental Plan button.').toBeVisible();
        // Any host: on AWS the link points at the AWS Dental URL, which the baseline's cross-app link check verifies.
        await expect.soft(resultsPage.lnkFindADentalPlan, 'Button should have a destination.').toHaveAttribute('href', /^https?:/);
    } else {
        await expect.soft(resultsPage.txtGoodNewsHeading, 'No Good News section for this member.').toHaveCount(0);
        await expect.soft(resultsPage.lnkFindADentalPlan, 'No Dental Plan card for this member.').toHaveCount(0);
    }
}
