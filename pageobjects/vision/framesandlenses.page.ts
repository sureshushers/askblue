import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/vision.content.json";

/**
 * Frames & Lenses page - the frames-preference question is NOT part of the
 * AskBlue Vision recommendation logic (any answer keeps the baseline).
 * Selecting "A plan with lower copays..." for the specialty-lens-treatment
 * preference is the second High Option trigger.
 *
 * Each question here is a native <fieldset>/<legend> pair, and both questions'
 * radio groups include an identical "Not applicable" option - so "Not applicable"
 * alone is ambiguous. Scope through getByRole('group', ...), whose accessible
 * name comes from the fieldset's own legend, to disambiguate.
 */
export class FramesAndLensesPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtFramesQuestion: Locator;
    readonly rdoFramesLowerPremiumLowerAllowance: Locator;
    readonly rdoFramesHigherPremiumHigherAllowance: Locator;
    readonly rdoFramesNotApplicable: Locator;

    readonly txtSpecialtyLensQuestion: Locator;
    readonly rdoSpecialtyLensHigherCopaysLowerPremium: Locator;
    readonly rdoSpecialtyLensLowerCopaysHigherPremium: Locator;
    readonly rdoSpecialtyLensNotApplicable: Locator;

    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByRole('heading', { name: content.framesAndLenses.header });
        this.txtFramesQuestion = page.getByText(content.framesAndLenses.framesPreference.question);
        this.txtSpecialtyLensQuestion = page.getByText(content.framesAndLenses.specialtyLensPreference.question);
        this.txtGlossaryHeading = page.getByRole('heading', { name: content.framesAndLenses.glossary.heading });

        // Self+1/Family coverage asks "would you and your family prefer?", so match the shared start of each question.
        const framesGroup = page.getByRole('group', { name: /plan options for frames/ });
        this.rdoFramesLowerPremiumLowerAllowance = framesGroup.getByRole('radio', { name: content.framesAndLenses.framesPreference.lowerPremiumLowerAllowance });
        this.rdoFramesHigherPremiumHigherAllowance = framesGroup.getByRole('radio', { name: content.framesAndLenses.framesPreference.higherPremiumHigherAllowance });
        this.rdoFramesNotApplicable = framesGroup.getByRole('radio', { name: content.framesAndLenses.framesPreference.notApplicable });

        const specialtyLensGroup = page.getByRole('group', { name: /plan options for specialty lens treatments/ });
        this.rdoSpecialtyLensHigherCopaysLowerPremium = specialtyLensGroup.getByRole('radio', { name: content.framesAndLenses.specialtyLensPreference.higherCopaysLowerPremium });
        this.rdoSpecialtyLensLowerCopaysHigherPremium = specialtyLensGroup.getByRole('radio', { name: content.framesAndLenses.specialtyLensPreference.lowerCopaysHigherPremium });
        this.rdoSpecialtyLensNotApplicable = specialtyLensGroup.getByRole('radio', { name: content.framesAndLenses.specialtyLensPreference.notApplicable });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Frames & Lenses header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtFramesQuestion, 'Frames preference question text check').toBeVisible();
        await expect.soft(this.rdoFramesLowerPremiumLowerAllowance, 'Lower premium/lower allowance radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoFramesHigherPremiumHigherAllowance, 'Higher premium/higher allowance radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoFramesNotApplicable, 'Frames "Not applicable" radio should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtSpecialtyLensQuestion, 'Specialty lens treatment preference question text check').toBeVisible();
        await expect.soft(this.rdoSpecialtyLensHigherCopaysLowerPremium, 'Higher copays/lower premium radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoSpecialtyLensLowerCopaysHigherPremium, 'Lower copays/higher premium radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoSpecialtyLensNotApplicable, 'Specialty lens "Not applicable" radio should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.framesAndLenses.glossary.premium), 'Premium glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.framesAndLenses.glossary.allowance), 'Allowance glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.framesAndLenses.glossary.copay), 'Copay glossary entry should be visible.').toBeVisible();
    }
}
