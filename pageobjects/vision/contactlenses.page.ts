import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/vision.content.json";

/**
 * Contact Lenses page - the plain contact-lens-preference question is NOT part
 * of the AskBlue Vision recommendation logic (any answer keeps the baseline).
 * Selecting "A plan with an allowance and discounts..." for the specialty
 * contact lens preference is the third High Option trigger.
 *
 * Same "Not applicable" collision as Frames & Lenses - scoped the same way,
 * through getByRole('group', ...) keyed off each fieldset's legend.
 */
export class ContactLensesPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtContactLensQuestion: Locator;
    readonly rdoLowerAllowanceLowerPremium: Locator;
    readonly rdoHigherAllowanceHigherPremium: Locator;
    readonly rdoContactLensNotApplicable: Locator;

    readonly txtSpecialtyContactLensQuestion: Locator;
    readonly rdoNoCoverageLowerPremium: Locator;
    readonly rdoAllowanceAndDiscountsHigherPremium: Locator;
    readonly rdoSpecialtyContactLensNotApplicable: Locator;

    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByRole('heading', { name: content.contactLenses.header });
        this.txtContactLensQuestion = page.getByText(content.contactLenses.contactLensPreference.question);
        this.txtSpecialtyContactLensQuestion = page.getByText(content.contactLenses.specialtyContactLensPreference.question);
        this.txtGlossaryHeading = page.getByRole('heading', { name: content.contactLenses.glossary.heading });

        // Self+1/Family coverage asks "would you and your family prefer?", so match the shared start of each question.
        const contactLensGroup = page.getByRole('group', { name: /plan options for contact lenses/ });
        this.rdoLowerAllowanceLowerPremium = contactLensGroup.getByRole('radio', { name: content.contactLenses.contactLensPreference.lowerAllowanceLowerPremium });
        this.rdoHigherAllowanceHigherPremium = contactLensGroup.getByRole('radio', { name: content.contactLenses.contactLensPreference.higherAllowanceHigherPremium });
        this.rdoContactLensNotApplicable = contactLensGroup.getByRole('radio', { name: content.contactLenses.contactLensPreference.notApplicable });

        const specialtyContactLensGroup = page.getByRole('group', { name: /plan options for specialty contact lenses/ });
        this.rdoNoCoverageLowerPremium = specialtyContactLensGroup.getByRole('radio', { name: content.contactLenses.specialtyContactLensPreference.noCoverageLowerPremium });
        this.rdoAllowanceAndDiscountsHigherPremium = specialtyContactLensGroup.getByRole('radio', { name: content.contactLenses.specialtyContactLensPreference.allowanceAndDiscountsHigherPremium });
        this.rdoSpecialtyContactLensNotApplicable = specialtyContactLensGroup.getByRole('radio', { name: content.contactLenses.specialtyContactLensPreference.notApplicable });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Contact Lenses header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtContactLensQuestion, 'Contact lens preference question text check').toBeVisible();
        await expect.soft(this.rdoLowerAllowanceLowerPremium, 'Lower allowance/lower premium radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoHigherAllowanceHigherPremium, 'Higher allowance/higher premium radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoContactLensNotApplicable, 'Contact lens "Not applicable" radio should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtSpecialtyContactLensQuestion, 'Specialty contact lens preference question text check').toBeVisible();
        await expect.soft(this.rdoNoCoverageLowerPremium, 'No coverage/lower premium radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoAllowanceAndDiscountsHigherPremium, 'Allowance and discounts/higher premium radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoSpecialtyContactLensNotApplicable, 'Specialty contact lens "Not applicable" radio should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.contactLenses.glossary.contactLenses), 'Contact lenses glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.contactLenses.glossary.fittingAndFollowUpExam), 'Contact lens fitting and follow-up exam glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.contactLenses.glossary.allowanceAndDiscounts), 'Allowance and discounts glossary entry should be visible.').toBeVisible();
    }
}
