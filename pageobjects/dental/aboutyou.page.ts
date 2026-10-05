import { type Page, type Locator, expect } from "@playwright/test";
import { BasePage } from "../base.page"
import content from "../../test-data/dental.content.json";

export class AboutYouPage extends BasePage {

    readonly txtHeader: Locator;
    readonly txtSubHeader: Locator;

    //Employment status
    readonly rdoFederalEmployee: Locator;
    readonly rdoRetiredFederalEmployee: Locator;
    readonly rdoUspsEmployee: Locator;
    readonly rdoRetiredUspsEmployee: Locator;
    readonly rdoRetiredUniformedServiceMember: Locator;
    readonly rdoNoneOfTheAbove: Locator;

    //ZIP Code
    readonly txtZipCodeQuestion: Locator;
    readonly txtZipCode: Locator;
    readonly chkDoNotLiveInUS: Locator;

    //Who needs dental coverage
    readonly txtCoverageQuestion: Locator;
    readonly rdoSelfOnly: Locator;
    readonly rdoSelfAndOne: Locator;
    readonly rdoFamily: Locator;

    readonly txtKeepInMindHeading: Locator;
    readonly txtKeepInMindMessage: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtHeader = page.getByRole('heading', { name: content.aboutYou.header });
        this.txtSubHeader = page.getByText(content.aboutYou.subHeader);

        this.rdoFederalEmployee = page.getByRole('radio', { name: content.aboutYou.employmentStatus.federalEmployee });
        this.rdoRetiredFederalEmployee = page.getByRole('radio', { name: content.aboutYou.employmentStatus.retiredFederalEmployee });
        this.rdoUspsEmployee = page.getByRole('radio', { name: content.aboutYou.employmentStatus.uspsEmployee });
        this.rdoRetiredUspsEmployee = page.getByRole('radio', { name: content.aboutYou.employmentStatus.retiredUspsEmployee });
        this.rdoRetiredUniformedServiceMember = page.getByRole('radio', { name: content.aboutYou.employmentStatus.retiredUniformedServiceMember });
        this.rdoNoneOfTheAbove = page.getByRole('radio', { name: content.aboutYou.employmentStatus.noneOfTheAbove });

        this.txtZipCodeQuestion = page.getByText(content.aboutYou.zipCode.question);
        // Single ZIP text input on this page.
        this.txtZipCode = page.getByRole('textbox').describe('ZIP Code');
        this.chkDoNotLiveInUS = page.getByRole('checkbox', { name: content.aboutYou.zipCode.doNotLiveInUS });

        this.txtCoverageQuestion = page.getByText(content.aboutYou.coverage.question);
        this.rdoSelfOnly = page.getByRole('radio', { name: content.aboutYou.coverage.selfOnly });
        this.rdoSelfAndOne = page.getByRole('radio', { name: content.aboutYou.coverage.selfAndOne });
        this.rdoFamily = page.getByRole('radio', { name: content.aboutYou.coverage.family });

        this.txtKeepInMindHeading = page.getByRole('heading', { name: content.aboutYou.keepInMind.heading });
        this.txtKeepInMindMessage = page.getByText(content.aboutYou.keepInMind.message);

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });
    }

    async answerAsFederalEmployeeSelfOnly(zipCode: string) {
        await this.selectRadio(this.rdoFederalEmployee);
        await this.typeText(this.txtZipCode, zipCode);
        await this.selectRadio(this.rdoSelfOnly);
    }

    /** zipCode null ticks "I do not live in the U.S." instead of entering a ZIP. */
    async answerAsFederalEmployee(zipCode: string | null, coverage: 'selfOnly' | 'selfAndOne' | 'family') {
        await this.selectRadio(this.rdoFederalEmployee);
        if (zipCode === null) await this.click(this.chkDoNotLiveInUS);
        else await this.typeText(this.txtZipCode, zipCode);
        await this.selectRadio({ selfOnly: this.rdoSelfOnly, selfAndOne: this.rdoSelfAndOne, family: this.rdoFamily }[coverage]);
    }

    async clickNext() {
        await this.click(this.btnNext);
    }

    async assertHeader() {
        await expect.soft(this.txtHeader, 'About You header should be visible.').toBeVisible();
        await expect.soft(this.txtSubHeader, 'About You sub-header should be visible.').toBeVisible();
    }

    async assertQuestionsSection() {
        await expect.soft(this.rdoFederalEmployee, 'Federal employee radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoRetiredFederalEmployee, 'Retired federal employee radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoUspsEmployee, 'USPS employee radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoRetiredUspsEmployee, 'Retired USPS employee radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoRetiredUniformedServiceMember, 'Retired uniformed service member radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoNoneOfTheAbove, '"None of the above" radio should be visible and enabled.').toBeVisible();

        // The ZIP Code and coverage questions only render once an employment
        // status is selected (progressive disclosure), so select one first.
        await this.selectRadio(this.rdoFederalEmployee);

        await expect.soft(this.txtZipCodeQuestion, 'ZIP Code question text check').toBeVisible();
        await expect.soft(this.txtZipCode, 'ZIP Code text field should be visible.').toBeVisible();
        await expect.soft(this.chkDoNotLiveInUS, '"I do not live in the U.S." checkbox should be visible.').toBeVisible();

        await expect.soft(this.txtCoverageQuestion, 'Dental coverage question text check').toBeVisible();
        await expect.soft(this.rdoSelfOnly, 'Self-only coverage radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoSelfAndOne, 'Self+1 coverage radio should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoFamily, 'Family coverage radio should be visible and enabled.').toBeVisible();
    }

    async assertKeepInMindSection() {
        await expect.soft(this.txtKeepInMindHeading, 'Keep in mind heading should be visible.').toBeVisible();
        await expect.soft(this.txtKeepInMindMessage, 'Keep in mind message should be visible.').toBeVisible();
    }
}
