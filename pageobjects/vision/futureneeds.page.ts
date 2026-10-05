import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/vision.content.json";

/**
 * Future Needs page - drives the first High Option trigger in the AskBlue
 * Vision logic: selecting "Specialty contact lenses" or "Specialty lens
 * treatments..." here upgrades the recommendation from Standard Option to
 * High Option (the remaining trigger conditions live on Frames & Lenses,
 * Contact Lenses, and Vision Costs).
 */
export class FutureNeedsPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtQuestion: Locator;
    readonly chkContactLenses: Locator;
    readonly chkSpecialtyContactLenses: Locator;
    readonly chkSpecificFrameCollection: Locator;
    readonly chkWiderFrameCollection: Locator;
    readonly chkStandardLensTreatments: Locator;
    readonly chkSpecialtyLensTreatments: Locator;
    readonly chkNoneOfTheAbove: Locator;

    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByRole('heading', { name: content.futureNeeds.header });
        this.txtQuestion = page.getByText(content.futureNeeds.question);
        this.chkContactLenses = page.getByRole('checkbox', { name: content.futureNeeds.contactLenses, exact: true });
        this.chkSpecialtyContactLenses = page.getByRole('checkbox', { name: content.futureNeeds.specialtyContactLenses });
        this.chkSpecificFrameCollection = page.getByRole('checkbox', { name: content.futureNeeds.specificFrameCollection });
        this.chkWiderFrameCollection = page.getByRole('checkbox', { name: content.futureNeeds.widerFrameCollection });
        this.chkStandardLensTreatments = page.getByRole('checkbox', { name: content.futureNeeds.standardLensTreatments });
        this.chkSpecialtyLensTreatments = page.getByRole('checkbox', { name: content.futureNeeds.specialtyLensTreatments });
        this.chkNoneOfTheAbove = page.getByRole('checkbox', { name: content.futureNeeds.noneOfTheAbove });

        this.txtGlossaryHeading = page.getByRole('heading', { name: content.futureNeeds.glossary.heading });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async selectNoneOfTheAbove() {
        await this.click(this.chkNoneOfTheAbove);
    }

    async selectSpecialtyContactLenses() {
        await this.click(this.chkSpecialtyContactLenses);
    }

    async selectSpecialtyLensTreatments() {
        await this.click(this.chkSpecialtyLensTreatments);
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Future Needs header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtQuestion, 'Future vision services question text check').toBeVisible();
        await expect.soft(this.chkContactLenses, 'Contact lenses checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkSpecialtyContactLenses, 'Specialty contact lenses checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkSpecificFrameCollection, 'Specific frame collection checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkWiderFrameCollection, 'Wider frame collection checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkStandardLensTreatments, 'Standard lens treatments checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkSpecialtyLensTreatments, 'Specialty lens treatments checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkNoneOfTheAbove, '"None of the above" checkbox should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.futureNeeds.glossary.specialtyContactLenses), 'Specialty contact lenses glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.futureNeeds.glossary.collectionOfFrames), 'Collection of frames glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.futureNeeds.glossary.standardLensTreatments), 'Standard lens treatments glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.futureNeeds.glossary.specialtyLensTreatments), 'Specialty lens treatments glossary entry should be visible.').toBeVisible();
    }
}
