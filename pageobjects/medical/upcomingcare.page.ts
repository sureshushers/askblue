import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/medical.content.json"

/**
 * Upcoming Care page (nav tab: "Future Needs") - follows the Health Needs page
 * in the recommendation flow.
 */
export class UpcomingCarePage extends BasePage {

    readonly txtHeader: Locator;

    readonly txtSeeingSpecialistQuestion: Locator;
    readonly rdoSeeingSpecialist: Locator;
    readonly rdoSeeingSpecialistNo: Locator;

    readonly txtUpcomingProcedureQuestion: Locator;
    readonly rdoUpcomingProcedure: Locator;
    readonly rdoUpcomingProcedureNo: Locator;

    readonly txtGivingBirthQuestion: Locator;
    readonly rdoGivingBirth: Locator;
    readonly rdoGivingBirthART: Locator;
    readonly rdoGivingBirthNo: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByText(content.upcomingCare.header);

        this.txtSeeingSpecialistQuestion = page.getByText(content.upcomingCare.seeingSpecialistQuestion);
        this.rdoSeeingSpecialist = page.getByRole('radio', { name: content.upcomingCare.seeingSpecialistYes });
        // Self+1/Family coverage rewords every answer, but "No" is always the last option in its group.
        this.rdoSeeingSpecialistNo = page.getByRole('radiogroup', { name: /more than 10 times/ }).getByRole('radio').last();

        this.txtUpcomingProcedureQuestion = page.getByText(content.upcomingCare.upcomingProcedureQuestion);
        this.rdoUpcomingProcedure = page.getByRole('radio', { name: content.upcomingCare.upcomingProcedureYes });
        this.rdoUpcomingProcedureNo = page.getByRole('radiogroup', { name: /surger/ }).getByRole('radio').last();

        this.txtGivingBirthQuestion = page.getByText(content.upcomingCare.givingBirthQuestion);
        // Two variants exist ("in the next year." vs "...and plan on using Assisted
        // Reproductive Technology"); the plain substring matches both, so pin the exact text.
        this.rdoGivingBirth = page.getByRole('radio', { name: content.upcomingCare.givingBirth });
        this.rdoGivingBirthART = page.getByRole('radio', { name: content.upcomingCare.givingBirthART });
        this.rdoGivingBirthNo = page.getByRole('radiogroup', { name: /giv(e|ing) birth/ }).getByRole('radio').last();

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async answerAllYes() {
        await this.selectRadio(this.rdoSeeingSpecialist);
        await this.selectRadio(this.rdoUpcomingProcedure);
        await this.selectRadio(this.rdoGivingBirth);
    }

    async selectSeeingSpecialistYes() {
        await this.selectRadio(this.rdoSeeingSpecialist);
    }

    async selectSeeingSpecialistNo() {
        await this.selectRadio(this.rdoSeeingSpecialistNo);
    }

    async selectUpcomingProcedureYes() {
        await this.selectRadio(this.rdoUpcomingProcedure);
    }

    async selectUpcomingProcedureNo() {
        await this.selectRadio(this.rdoUpcomingProcedureNo);
    }

    async selectGivingBirthYes() {
        await this.selectRadio(this.rdoGivingBirth);
    }

    async selectGivingBirthART() {
        await this.selectRadio(this.rdoGivingBirthART);
    }

    async selectGivingBirthNo() {
        await this.selectRadio(this.rdoGivingBirthNo);
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'Future Needs header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.txtSeeingSpecialistQuestion, 'Health care provider visits question text check').toBeVisible();
        await expect.soft(this.rdoSeeingSpecialist, '"Yes, more than 10 times" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoSeeingSpecialistNo, '"No, not more than 10 times" radio should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtUpcomingProcedureQuestion, 'Planned surgeries/hospital stays question text check').toBeVisible();
        await expect.soft(this.rdoUpcomingProcedure, '"Yes, upcoming surgery" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoUpcomingProcedureNo, '"No upcoming surgery" radio should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtGivingBirthQuestion, 'Giving birth question text check').toBeVisible();
        await expect.soft(this.rdoGivingBirth, '"Yes, giving birth" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoGivingBirthART, '"Yes, giving birth with ART" radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoGivingBirthNo, '"No, not giving birth" radio should be visible and enabled.').toBeVisible();
    }
}
