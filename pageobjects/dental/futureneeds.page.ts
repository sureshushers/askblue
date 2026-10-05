import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/dental.content.json";

/**
 * Future Needs page - drives the first High Option trigger in the AskBlue Dental
 * logic: selecting "Periodontal..." or "Root canals..." here upgrades the
 * recommendation from Standard Option to High Option (all other trigger
 * conditions live on the Dental Costs and Orthodontics pages).
 */
export class FutureNeedsPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtQuestion: Locator;
    readonly chkBasicServices: Locator;
    readonly chkFillingsOralSurgery: Locator;
    readonly chkPeriodontalScaling: Locator;
    readonly chkRootCanals: Locator;
    readonly chkOrthodonticServices: Locator;
    readonly chkNoneOfTheAbove: Locator;

    readonly txtGlossaryHeading: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByRole('heading', { name: content.futureNeeds.header });
        this.txtQuestion = page.getByText(content.futureNeeds.question);
        this.chkBasicServices = page.getByRole('checkbox', { name: content.futureNeeds.basicServices });
        this.chkFillingsOralSurgery = page.getByRole('checkbox', { name: content.futureNeeds.fillingsOralSurgery });
        this.chkPeriodontalScaling = page.getByRole('checkbox', { name: content.futureNeeds.periodontalScaling });
        this.chkRootCanals = page.getByRole('checkbox', { name: content.futureNeeds.rootCanals });
        this.chkOrthodonticServices = page.getByRole('checkbox', { name: content.futureNeeds.orthodonticServices });
        this.chkNoneOfTheAbove = page.getByRole('checkbox', { name: content.futureNeeds.noneOfTheAbove });

        this.txtGlossaryHeading = page.getByRole('heading', { name: content.futureNeeds.glossary.heading });

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async selectNoneOfTheAbove() {
        await this.click(this.chkNoneOfTheAbove);
    }

    async selectPeriodontalScaling() {
        await this.click(this.chkPeriodontalScaling);
    }

    async selectRootCanals() {
        await this.click(this.chkRootCanals);
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Future Needs header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtQuestion, 'Future dental services question text check').toBeVisible();
        await expect.soft(this.chkBasicServices, 'Basic services checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkFillingsOralSurgery, 'Fillings/oral surgery checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkPeriodontalScaling, 'Periodontal scaling checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkRootCanals, 'Root canals checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkOrthodonticServices, 'Orthodontic services checkbox should be visible and enabled.').toBeVisible();
        await expect.soft(this.chkNoneOfTheAbove, '"None of the above" checkbox should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection() {
        await expect.soft(this.txtGlossaryHeading, 'Glossary heading should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.futureNeeds.glossary.periodontalScaling), 'Periodontal scaling glossary entry should be visible.').toBeVisible();
        await expect.soft(this.page.getByText(content.futureNeeds.glossary.orthodonticServices), 'Orthodontic services glossary entry should be visible.').toBeVisible();
    }
}
