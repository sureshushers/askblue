import { type Page, type Locator, expect} from "@playwright/test"



export class WelcomePage {

    readonly btnYesBlueStandard: Locator;
    readonly btnYesBlueBasic:Locator;
    readonly btnYesBlueFocus:Locator;
    readonly btnUnsure:Locator;
    readonly btnNoImNotAMember: Locator;
    readonly btnContinue: Locator;
    readonly txtMainHeader: Locator;
    readonly txtSecondaryHeader: Locator;
    readonly txtMemberQuestion:Locator;
    readonly txtHeroHeader: Locator;

    constructor(public readonly page:Page){
        
        this.page = page;
        this.txtHeroHeader = page.locator(`.hero-header`)
        this.btnYesBlueStandard = page.locator('div').filter({ hasText: /^Yes, I have Blue Standard$/ });
        this.btnYesBlueBasic = page.locator('div').filter({ hasText: /^Yes, I have Blue Basic$/ });
        this.btnYesBlueFocus = page.locator('div').filter({ hasText: /^Yes, I have Blue Focus$/ })
        this.btnUnsure = page.locator('div').filter({ hasText: /^Yes, Unsure what plan I have$/ });
        this.btnNoImNotAMember = page.locator('div').filter({ hasText: /^No, I'm not a Member$/ });
        this.btnContinue = page.getByRole('button', {name: 'Continue'});
        this.txtMainHeader = page.getByRole('heading', { name: 'Welcome to the AskBlueSM FEP' })//page.getByRole('heading', { name: 'Welcome to the AskBlue FEP' })
        this.txtSecondaryHeader = page.getByText('Use our product selection')
        this.txtMemberQuestion = page.getByRole('heading', { name: 'Are you currently enrolled in' })
    }
//Welcome to the AskBlue FEP Medical Plan Finder
    
  async __init__(){
    await this.page.goto('', {waitUntil:"domcontentloaded"});
  }
  async assertUserControls(){
    await expect.soft(this.btnYesBlueStandard, `Yes I'm a Member button should be visible.`).toBeVisible();
    await expect.soft(this.btnYesBlueStandard, `Yes I'm a Member button should have right text.`).toHaveText(`Yes, I have Blue Standard`)
    await expect.soft(this.btnYesBlueStandard, `Yes I'm a Member button should be enabled.`).toBeEnabled();

    await expect.soft(this.btnYesBlueBasic, `Yes I'm a Member button should be visible.`).toBeVisible();
    await expect.soft(this.btnYesBlueBasic, `Yes I'm a Member button should have right text.`).toHaveText(`Yes, I have Blue Basic`)
    await expect.soft(this.btnYesBlueBasic, `Yes I'm a Member button should be enabled.`).toBeEnabled();

    await expect.soft(this.btnYesBlueFocus, `Yes I'm a Member button should be visible.`).toBeVisible();
    await expect.soft(this.btnYesBlueFocus, `Yes I'm a Member button should have right text.`).toHaveText(`Yes, I have Blue Focus`)
    await expect.soft(this.btnYesBlueFocus, `Yes I'm a Member button should be enabled.`).toBeEnabled();

    await expect.soft(this.btnUnsure, `Yes I'm a Member button should be visible.`).toBeVisible();
    await expect.soft(this.btnUnsure, `Yes I'm a Member button should have right text.`).toHaveText(`Yes, Unsure what plan I have`)
    await expect.soft(this.btnUnsure, `Yes I'm a Member button should be enabled.`).toBeEnabled();

    await expect.soft(this.btnNoImNotAMember, `No I'm not a Member button should be visible`).toBeVisible();
    await expect.soft(this.btnNoImNotAMember, `No I'm not a Member button should have right text.`).toHaveText(`No, I'm not a Member`);
    await expect.soft(this.btnNoImNotAMember, `No I'm not a Member button should be enabled.`).toBeEnabled()
  }

  async assertHeaderSection(){
    await expect.soft(this.txtMainHeader,`Welcome Headline text should be displayed`).toBeVisible()
    await expect.soft(this.txtMainHeader, `Welcome Headline text should have right text`).toHaveText(`Welcome to the AskBlueSM FEP Medical Plan Finder`)

    await expect.soft(this.txtSecondaryHeader,`'Use our product selection' secondary headline should be displayed`).toBeVisible()
    await expect.soft(this.txtSecondaryHeader, `'Use our product selection' secondary headline should have right text`).toHaveText(`Use our product selection tool to get a plan recommendation based on your health care needs.`)
  }

  async assertAreYouAMemberQuestionVerbiage(){
    await expect.soft(this.txtMemberQuestion, `'Are you a member' question text should have the right text.`).toHaveText(`Are you currently enrolled in the Blue Cross and Blue Shield Service Benefit Plan?`)
  }

  async assertHeroHeader(){
    await expect.soft(this.txtHeroHeader,`Welcome Headline text should be displayed`).toBeVisible()
    await expect.soft(this.txtHeroHeader, `Welcome Headline text should have right text`).toHaveText(`Welcome to the AskBlueSM FEP Medical Plan Finder`)
    await expect.soft(this.txtSecondaryHeader,`'Use our product selection' secondary headline should be displayed`).toBeVisible()
    await expect.soft(this.txtSecondaryHeader, `'Use our product selection' secondary headline should have right text`).toHaveText(`Use our product selection tool to get a plan recommendation based on your health care needs.`)
  }
  

  async navigateToNextPage(isMember:boolean){
    try {
      if (isMember){
        await this.btnYesBlueStandard.click()
      }else{
        await this.btnNoImNotAMember.click()
      }
      await this.btnContinue.click();
    
    } catch (error) {
      console.log(`Error Occured: ${error}`)  
    }
  }

}