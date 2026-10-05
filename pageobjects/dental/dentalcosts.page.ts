import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/dental.content.json";

/**
 * Dental Costs page - drives three of the five High Option triggers in the
 * AskBlue Dental logic:
 *   - "A plan with unlimited coverage..." for the plan-preference question
 *   - A score of 6 or 7 ("Agree"/"Strongly Agree") on the premium-tolerance question
 *   - A score of 6 or 7 on the out-of-network-flexibility question
 *
 * The two 1-7 "agree/disagree" questions are rendered as custom
 * role="radio" score buttons whose accessible names ("Strongly Disagree" ...
 * "Strongly Agree") are IDENTICAL across both questions - there's no
 * fieldset/aria-labelledby tying a radio to its question, only a <legend>
 * immediately followed by the button group in the DOM. So each scale is
 * scoped to the legend's own immediate sibling rather than by role+name alone
 * (mirrors why healthneeds.page.ts on the Medical side scopes via getByLabel
 * first - same "identical option text repeated per question" problem).
 */
export class DentalCostsPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtPlanPreferenceQuestion: Locator;
    readonly rdoLowerPremiumAnnualMax: Locator;
    readonly rdoHigherPremiumUnlimited: Locator;
    readonly rdoPlanPreferenceNotApplicable: Locator;
    readonly lnkPricingTool: Locator;

    readonly txtHigherPremiumQuestion: Locator;
    readonly txtFlexibilityQuestion: Locator;
    readonly lnkProviderDirectory: Locator;

    readonly txtGlossaryHeading: Locator;

    private readonly higherPremiumScale: Locator;
    private readonly flexibilityScale: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByRole('heading', { name: content.dentalCosts.header });
        this.txtPlanPreferenceQuestion = page.getByText(content.dentalCosts.planPreference.question);
        this.rdoLowerPremiumAnnualMax = page.getByRole('radio', { name: content.dentalCosts.planPreference.lowerPremiumAnnualMax });
        this.rdoHigherPremiumUnlimited = page.getByRole('radio', { name: content.dentalCosts.planPreference.higherPremiumUnlimited });
        this.rdoPlanPreferenceNotApplicable = page.getByRole('radio', { name: content.dentalCosts.planPreference.notApplicable });
        this.lnkPricingTool = page.getByRole('link', { name: content.dentalCosts.pricingToolLink });

        this.txtHigherPremiumQuestion = page.getByText(content.dentalCosts.higherPremiumForUnexpectedNeedsQuestion);
        this.txtFlexibilityQuestion = page.getByText(content.dentalCosts.flexibilityOutOfNetworkQuestion);
        this.lnkProviderDirectory = page.getByRole('link', { name: content.dentalCosts.providerDirectoryLink });

        this.txtGlossaryHeading = page.getByRole('heading', { name: content.dentalCosts.glossary.heading });

        // Self+1/Family coverage words these as "My family would rather..."/"My family wants...",
        // so match the part of each question both wordings share.
        this.higherPremiumScale = page
            .locator('legend', { hasText: /rather pay a higher premium to cover any unexpected dental needs/ })
            .locator('xpath=following-sibling::*[1]');
        this.flexibilityScale = page
            .locator('legend', { hasText: /the flexibility of seeing an out-of-network dentist/ })
            .locator('xpath=following-sibling::*[1]');

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async selectHigherPremiumForUnexpectedNeeds(score: 1 | 2 | 3 | 4 | 5 | 6 | 7) {
        // exact: true matters here - "Agree" is a substring of "Disagree", "Strongly
        // Disagree", "Moderately Disagree" AND "Strongly Agree", so a non-exact match
        // resolves to up to 6 of the 7 score buttons instead of the one intended.
        await this.click(this.scaleButton(this.higherPremiumScale, score));
    }

    async selectFlexibilityToSeeOutOfNetworkDentist(score: 1 | 2 | 3 | 4 | 5 | 6 | 7) {
        await this.click(this.scaleButton(this.flexibilityScale, score));
    }

    /** Self Only names the scale points ("Strongly Disagree"...); Self+1/Family names them "1"-"7". */
    private scaleButton(scale: Locator, score: 1 | 2 | 3 | 4 | 5 | 6 | 7) {
        return scale.getByRole('radio', { name: this.scaleLabel(score), exact: true })
            .or(scale.getByRole('radio', { name: String(score), exact: true }));
    }

    private scaleLabel(score: 1 | 2 | 3 | 4 | 5 | 6 | 7) {
        const labels = content.dentalCosts.scale;
        return [
            labels.stronglyDisagree,
            labels.disagree,
            labels.moderatelyDisagree,
            labels.neutral,
            labels.slightlyAgree,
            labels.agree,
            labels.stronglyAgree,
        ][score - 1];
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Dental Costs header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtPlanPreferenceQuestion, 'Dental plan preference question text check').toBeVisible();
        await expect.soft(this.rdoLowerPremiumAnnualMax, 'Lower premium/annual max radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoHigherPremiumUnlimited, 'Higher premium/unlimited coverage radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoPlanPreferenceNotApplicable, 'Plan preference "Not applicable" radio should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtHigherPremiumQuestion, 'Higher premium for unexpected needs question text check').toBeVisible();
        await expect.soft(this.txtFlexibilityQuestion, 'Out-of-network flexibility question text check').toBeVisible();
        for (const score of [1, 2, 3, 4, 5, 6, 7] as const) {
            await expect.soft(this.higherPremiumScale.getByRole('radio', { name: this.scaleLabel(score), exact: true }), `Higher premium scale button ${score} should be visible.`).toBeVisible();
            await expect.soft(this.flexibilityScale.getByRole('radio', { name: this.scaleLabel(score), exact: true }), `Flexibility scale button ${score} should be visible.`).toBeVisible();
        }
    }

    async assertLinks() {
        await expect.soft(this.lnkPricingTool, 'Dental Care Pricing Tool link should be visible.').toBeVisible();
        await expect.soft(this.lnkProviderDirectory, 'Provider Directory link should be visible.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.dentalCosts.glossary.annualMaximum), 'Annual maximum glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.dentalCosts.glossary.allDentalServices), 'All dental services glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.dentalCosts.glossary.premium), 'Premium glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.dentalCosts.glossary.unlimitedCoverage), 'Unlimited coverage glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.dentalCosts.glossary.unexpectedDentalNeeds), 'Unexpected dental needs glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.dentalCosts.glossary.outOfNetworkDentist), 'Out-of-network dentist glossary entry should be visible.').toBeVisible();
    }
}
