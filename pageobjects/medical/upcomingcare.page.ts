import { type Page, type Locator, expect } from "@playwright/test";
import content from "../../test-data/medical.content.json"

/**
 * Upcoming Care page (nav tab: "Future Needs") - follows the Health Needs page
 * in the recommendation flow.
 */
export class UpcomingCarePage {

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

    constructor(public readonly page: Page) {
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
        await this.rdoSeeingSpecialist.click();
        await this.rdoUpcomingProcedure.click();
        await this.rdoGivingBirth.click();
    }

    async selectSeeingSpecialistYes() {
        await this.rdoSeeingSpecialist.click();
    }

    async selectSeeingSpecialistNo() {
        await this.rdoSeeingSpecialistNo.click();
    }

    async selectUpcomingProcedureYes() {
        await this.rdoUpcomingProcedure.click();
    }

    async selectUpcomingProcedureNo() {
        await this.rdoUpcomingProcedureNo.click();
    }

    async selectGivingBirthYes() {
        await this.rdoGivingBirth.click();
    }

    async selectGivingBirthART() {
        await this.rdoGivingBirthART.click();
    }

    async selectGivingBirthNo() {
        await this.rdoGivingBirthNo.click();
    }

    async clickNext() {
        await this.btnNext.click();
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
