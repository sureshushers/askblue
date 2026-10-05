import { type Page, type Locator, expect} from "@playwright/test"
import { BasePage } from "../base.page"
import content from "../../test-data/medical.content.json"
import { exactTextRegex } from "../../utils/text"



export class WelcomePage extends BasePage {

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

    constructor(page: Page) {
        super(page);
        this.txtHeroHeader = page.locator(`.hero-header`)
        this.btnYesBlueStandard = page.locator('div').filter({ hasText: exactTextRegex(content.welcome.planButtons.blueStandard) });
        this.btnYesBlueBasic = page.locator('div').filter({ hasText: exactTextRegex(content.welcome.planButtons.blueBasic) });
        this.btnYesBlueFocus = page.locator('div').filter({ hasText: exactTextRegex(content.welcome.planButtons.blueFocus) })
        this.btnUnsure = page.locator('div').filter({ hasText: exactTextRegex(content.welcome.planButtons.unsure) });
        this.btnNoImNotAMember = page.locator('div').filter({ hasText: exactTextRegex(content.welcome.planButtons.notAMember) });
        this.btnContinue = page.getByRole('button', {name: content.welcome.continueButton});
        this.txtMainHeader = page.getByRole('heading', { name: content.welcome.heroHeader })
        this.txtSecondaryHeader = page.getByText(content.welcome.secondaryHeader)
        this.txtMemberQuestion = page.getByRole('heading', { name: content.welcome.memberQuestion })
    }

    async __init__(){
    await this.page.goto('', {waitUntil:"domcontentloaded"});
  }
  async assertUserControls(){
    await expect.soft(this.btnYesBlueStandard, `Yes I'm a Member button should be visible.`).toBeVisible();
    await expect.soft(this.btnYesBlueStandard, `Yes I'm a Member button should have right text.`).toHaveText(content.welcome.planButtons.blueStandard)
    await expect.soft(this.btnYesBlueStandard, `Yes I'm a Member button should be enabled.`).toBeEnabled();

    await expect.soft(this.btnYesBlueBasic, `Yes I'm a Member button should be visible.`).toBeVisible();
    await expect.soft(this.btnYesBlueBasic, `Yes I'm a Member button should have right text.`).toHaveText(content.welcome.planButtons.blueBasic)
    await expect.soft(this.btnYesBlueBasic, `Yes I'm a Member button should be enabled.`).toBeEnabled();

    await expect.soft(this.btnYesBlueFocus, `Yes I'm a Member button should be visible.`).toBeVisible();
    await expect.soft(this.btnYesBlueFocus, `Yes I'm a Member button should have right text.`).toHaveText(content.welcome.planButtons.blueFocus)
    await expect.soft(this.btnYesBlueFocus, `Yes I'm a Member button should be enabled.`).toBeEnabled();

    await expect.soft(this.btnUnsure, `Yes I'm a Member button should be visible.`).toBeVisible();
    await expect.soft(this.btnUnsure, `Yes I'm a Member button should have right text.`).toHaveText(content.welcome.planButtons.unsure)
    await expect.soft(this.btnUnsure, `Yes I'm a Member button should be enabled.`).toBeEnabled();

    await expect.soft(this.btnNoImNotAMember, `No I'm not a Member button should be visible`).toBeVisible();
    await expect.soft(this.btnNoImNotAMember, `No I'm not a Member button should have right text.`).toHaveText(content.welcome.planButtons.notAMember);
    await expect.soft(this.btnNoImNotAMember, `No I'm not a Member button should be enabled.`).toBeEnabled()
  }

  async assertHeaderSection(){
    await expect.soft(this.txtMainHeader,`Welcome Headline text should be displayed`).toBeVisible()
    await expect.soft(this.txtMainHeader, `Welcome Headline text should have right text`).toHaveText(content.welcome.heroHeader)

    await expect.soft(this.txtSecondaryHeader,`'Use our product selection' secondary headline should be displayed`).toBeVisible()
    await expect.soft(this.txtSecondaryHeader, `'Use our product selection' secondary headline should have right text`).toHaveText(content.welcome.secondaryHeader)
  }

  async assertAreYouAMemberQuestionVerbiage(){
    await expect.soft(this.txtMemberQuestion, `'Are you a member' question text should have the right text.`).toHaveText(content.welcome.memberQuestion)
  }

  async assertHeroHeader(){
    await expect.soft(this.txtHeroHeader,`Welcome Headline text should be displayed`).toBeVisible()
    await expect.soft(this.txtHeroHeader, `Welcome Headline text should have right text`).toHaveText(content.welcome.heroHeader)
    await expect.soft(this.txtSecondaryHeader,`'Use our product selection' secondary headline should be displayed`).toBeVisible()
    await expect.soft(this.txtSecondaryHeader, `'Use our product selection' secondary headline should have right text`).toHaveText(content.welcome.secondaryHeader)
  }


  async navigateToNextPage(isMember:boolean){
    try {
      if (isMember){
        await this.click(this.btnYesBlueStandard)
      }else{
        await this.click(this.btnNoImNotAMember)
      }
      await this.click(this.btnContinue);

    } catch (error) {
      console.log(`Error Occured: ${error}`)
    }
  }

}
