import {type Page, expect, type Locator} from '@playwright/test'
import { BasePage } from '../base.page'
import content from '../../test-data/medical.content.json'

export class AboutYouSection extends BasePage {
    readonly txtEyeBrow:Locator;
    readonly lnkAboutYouTab:Locator;
    readonly txtHeader1:Locator;
    readonly txtHeader2:Locator;
    readonly txtHeader3:Locator;

    //Program question (new as of this refresh - FEHB vs PSHB)
    readonly txtProgram: Locator;
    readonly rdoFederalEmployeesHealth: Locator;
    readonly rdoPostalServiceHealth: Locator;

    //Question 1 - Employment status
    readonly txtEmploymentStatus:Locator;
    readonly txtEmployed: Locator;
    readonly rdoEmployed:Locator
    readonly txtRetired: Locator;
    readonly rdoRetired:Locator


    //Question 2 - Agency
    readonly txtAgency:Locator;
    readonly txtDepartmentOfDefense: Locator;
    readonly rdoDepartmentOfDefense:Locator
    readonly txtDepartmentOfEnergy: Locator;
    readonly rdoDepartmentOfEnengy:Locator
    readonly txtDepartmentOfVeterans: Locator;
    readonly rdoDepartmentOfVeterans:Locator;
    readonly txtDepartmentOfHomelandSecurity: Locator;
    readonly rdoDepartmentOfHomelandSecurity:Locator;
    readonly txtDepartmentOfCommerce: Locator;
    readonly rdoDepartmentOfCommerce:Locator;
    readonly txtDepartmentOfEnvironmentalProtection: Locator;
    readonly rdoDepartmentOfEnvironmentalProtection:Locator;
    readonly txtDepartmentOfHealthService: Locator;
    readonly rdoDepartmentOfHealthService:Locator;
    readonly txtOthers: Locator;
    readonly rdoOthers:Locator;
    readonly txtNotSure: Locator;
    readonly rdoNotSure:Locator;
    // Note: "U.S. Postal Service" is no longer an Agency option - USPS employees now
    // answer "Postal Service Health Benefits (PSHB)" in the Program question above instead.

    //Question 3 - Who needs coverage
    readonly txtWhoNeedsCoverage: Locator;
    readonly txtSelfOnly: Locator;
    readonly rdoSelfOnly: Locator;
    readonly txtFamily: Locator;
    readonly rdoFamily: Locator;
    readonly txtSelfAndOne: Locator;
    readonly rodSelfAndOne: Locator;

    readonly txtKeepInMind: Locator;
    readonly txtMessage: Locator;

    readonly btnNext: Locator;

    constructor(page: Page) {
        super(page);
        this.txtEyeBrow = page.getByText(content.aboutYou.eyeBrow);
        this.txtHeader1 = page.getByText(content.aboutYou.header1);
        this.txtHeader2 = page.getByText(content.aboutYou.header2)
        this.txtHeader3 = page.getByText(content.aboutYou.header3);

        //Program question
        this.txtProgram = page.getByText(content.aboutYou.program.question);
        this.rdoFederalEmployeesHealth = page.getByRole('radio', { name: content.aboutYou.program.fehb });
        this.rdoPostalServiceHealth = page.getByRole('radio', { name: content.aboutYou.program.pshb });

        //Question 1 - Employment status
        this.txtEmploymentStatus = page.getByText(content.aboutYou.employmentStatus.question);
        this.rdoEmployed = page.getByRole('radio', { name: content.aboutYou.employmentStatus.employed });
        this.txtEmployed = this.rdoEmployed;
        this.rdoRetired = page.getByRole('radio', { name: content.aboutYou.employmentStatus.retired });
        this.txtRetired = this.rdoRetired;

        //Question 2 - Agency
        this.txtAgency = page.getByText(content.aboutYou.agency.question);
        this.rdoDepartmentOfDefense = page.getByRole('radio', { name: content.aboutYou.agency.departmentOfDefense });
        this.txtDepartmentOfDefense = this.rdoDepartmentOfDefense;
        this.rdoDepartmentOfEnengy = page.getByRole('radio', { name: content.aboutYou.agency.departmentOfEnergy });
        this.txtDepartmentOfEnergy = this.rdoDepartmentOfEnengy;
        this.rdoDepartmentOfVeterans = page.getByRole('radio', { name: content.aboutYou.agency.departmentOfVeteransAffairs });
        this.txtDepartmentOfVeterans = this.rdoDepartmentOfVeterans;
        this.rdoDepartmentOfHomelandSecurity = page.getByRole('radio', { name: content.aboutYou.agency.departmentOfHomelandSecurity });
        this.txtDepartmentOfHomelandSecurity = this.rdoDepartmentOfHomelandSecurity;
        this.rdoDepartmentOfCommerce = page.getByRole('radio', { name: content.aboutYou.agency.departmentOfCommerce });
        this.txtDepartmentOfCommerce = this.rdoDepartmentOfCommerce;
        this.rdoDepartmentOfEnvironmentalProtection = page.getByRole('radio', { name: content.aboutYou.agency.environmentalProtectionAgency });
        this.txtDepartmentOfEnvironmentalProtection = this.rdoDepartmentOfEnvironmentalProtection;
        this.rdoDepartmentOfHealthService = page.getByRole('radio', { name: content.aboutYou.agency.healthAndHumanServices });
        this.txtDepartmentOfHealthService = this.rdoDepartmentOfHealthService;
        this.rdoOthers = page.getByRole('radio', { name: content.aboutYou.agency.other, exact: true });
        this.txtOthers = this.rdoOthers;
        this.rdoNotSure = page.getByRole('radio', { name: content.aboutYou.agency.notSure });
        this.txtNotSure = this.rdoNotSure;

        //Question 3 - Who needs coverage
        this.txtWhoNeedsCoverage = page.getByText(content.aboutYou.coverage.question);
        this.rdoSelfOnly = page.getByRole('radio', { name: content.aboutYou.coverage.selfOnly });
        this.txtSelfOnly = this.rdoSelfOnly;
        this.rodSelfAndOne = page.getByRole('radio', { name: content.aboutYou.coverage.selfAndOne });
        this.txtSelfAndOne = this.rodSelfAndOne;
        this.rdoFamily = page.getByRole('radio', { name: content.aboutYou.coverage.family });
        this.txtFamily = this.rdoFamily;

        //Glossary Section
        this.txtKeepInMind = page.getByRole('heading', { name: content.aboutYou.glossary.heading });
        this.txtMessage = page.getByText(content.aboutYou.glossary.message);

        this.btnNext = page.getByRole('button', { name: content.common.nextButton });

    }

    async clickNext(){
        await this.click(this.btnNext);
    }

    async answerAsFederalEmployeeDoDSelfOnly(){
        await this.selectRadio(this.rdoFederalEmployeesHealth);
        await this.selectRadio(this.rdoEmployed);
        await this.selectRadio(this.rdoDepartmentOfDefense);
        await this.selectRadio(this.rdoSelfOnly);
    }

    async getAllPageDetails(){
        // Legacy exploratory helper. There are now multiple <fieldset> groups on this
        // page (Program, Employment, Agency, Coverage), so a bare `fieldset` locator
        // resolves to more than one element and violates Playwright's strict mode on
        // `.click()`. Scope to the first group instead of asserting on all of them.
        await this.click(this.page.locator(`fieldset`).first(), 'the first question group')
    }

    async assertEyeBrow(){
        await expect.soft(this.txtEyeBrow,`AskBlue EyeBrow`).toBeVisible()
        await expect.soft(this.txtEyeBrow, `AskBlue EyeBrow`).toHaveText(content.aboutYou.eyeBrow)
    }

    async assertHeroHeader(){
        await expect.soft(this.txtHeader1,`Hero Header 1`).toBeVisible()
        await expect.soft(this.txtHeader1, `Hero Header 1`).toHaveText(content.aboutYou.header1)
        await expect.soft(this.txtHeader2,`Hero Header 2`).toBeVisible()
        await expect.soft(this.txtHeader2, `Hero Header 2`).toHaveText(content.aboutYou.header2)
        await expect.soft(this.txtHeader3,`Secondary Header`).toBeVisible()
        await expect.soft(this.txtHeader3, `Secondary Header`).toHaveText(content.aboutYou.header3)

    }

    async assertProgramQuestion(){
        await expect.soft(this.txtProgram, 'Program question text check').toBeVisible()
        await expect.soft(this.rdoFederalEmployeesHealth, 'FEHB radio button should be visible and enabled.').toBeVisible()
        await expect.soft(this.rdoPostalServiceHealth, 'PSHB radio button should be visible and enabled.').toBeVisible()
    }

    async assertQuestionSection(){
        await this.assertProgramQuestion();

        await expect.soft(this.txtEmploymentStatus, 'Question on Employment status text check').toBeVisible()
        await expect.soft(this.rdoEmployed, 'I\'m employed radio button should be visible and enabled').toBeVisible()
        await expect.soft(this.rdoRetired, 'Retired radio button should be visible and enabled').toBeVisible()
        await expect.soft(this.rdoRetired, 'Retired radio button should be unchecked by default').toBeChecked({checked:false})

        // The Agency question only renders once both the Program and Employment
        // Status questions are answered (it doesn't apply to PSHB/postal employees).
        await this.selectRadio(this.rdoFederalEmployeesHealth);
        await this.selectRadio(this.rdoEmployed);

        await expect.soft(this.txtAgency, 'Federal Agency Question text check').toBeVisible()
        await expect.soft(this.rdoDepartmentOfDefense, 'Department of Defense radio button should be visible and enabled').toBeVisible()
        await expect.soft(this.rdoDepartmentOfEnengy, 'Department of Energy radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoDepartmentOfVeterans, 'Department of Veterans radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoDepartmentOfHomelandSecurity, 'Department of Homeland Security radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoDepartmentOfCommerce, 'Department of Commerce radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoDepartmentOfEnvironmentalProtection, 'Department of Environment Protection radio button should be visible and enabled.').toBeVisible()
        await expect.soft(this.rdoDepartmentOfHealthService, 'Health and Human Service radio button should be visible and enabled.').toBeVisible()
        await expect.soft(this.rdoOthers, 'Others radio button should be visible and enabled.').toBeVisible()
        await expect.soft(this.rdoNotSure, 'I\'m not sure radio button should be visible and enabled.').toBeVisible();

        await expect.soft(this.txtWhoNeedsCoverage, 'Who needs coverage text check').toBeVisible()
        await expect.soft(this.rdoSelfOnly, 'Self Only radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rodSelfAndOne, 'Self+1 radio button should be visible and enabled.').toBeVisible();
        await expect.soft(this.rdoFamily, 'Family radio button should be visible and enabled.').toBeVisible();
    }

    async assertGlossarySection(){
        await expect.soft(this.txtKeepInMind, 'Glossary Heading text check').toHaveText(content.aboutYou.glossary.heading);
        await expect.soft(this.txtMessage, 'Glossary Message text check').toHaveText(content.aboutYou.glossary.message)
    }




}
