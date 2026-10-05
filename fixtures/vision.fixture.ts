import { test as base } from "@playwright/test"
import { WelcomePage } from "../pageobjects/vision/welcome.page"
import { IntroPage } from "../pageobjects/vision/intro.page"
import { FooterSection } from "../pageobjects/vision/footer.section"
import { AboutYouPage } from "../pageobjects/vision/aboutyou.page"
import { FutureNeedsPage } from "../pageobjects/vision/futureneeds.page"
import { FramesAndLensesPage } from "../pageobjects/vision/framesandlenses.page"
import { ContactLensesPage } from "../pageobjects/vision/contactlenses.page"
import { VisionCostsPage } from "../pageobjects/vision/visioncosts.page"
import { ResultsPage } from "../pageobjects/vision/results.page"
import { ProgressBarSection } from "../pageobjects/shared/progressbar.section"

type VisionFixtures = {
    welcomePage: WelcomePage,
    footerSection: FooterSection,
    introPageMember: IntroPage,
    introPageNonMember: IntroPage,
    aboutYouPageMember: AboutYouPage,
    aboutYouPageNonMember: AboutYouPage,
    futureNeedsPage: FutureNeedsPage,
    framesAndLensesPage: FramesAndLensesPage,
    contactLensesPage: ContactLensesPage,
    visionCostsPage: VisionCostsPage,
    resultsPage: ResultsPage,
    progressBar: ProgressBarSection,
}

export const test = base.extend<VisionFixtures>({
    welcomePage: async ({ page }, use) => {
        const welcomePage = new WelcomePage(page);
        await welcomePage.__init__();
        await use(welcomePage);
    },

    footerSection: async ({ page }, use) => {
        await use(new FooterSection(page));
    },

    introPageMember: async ({ page }, use) => {
        const welcomePage = new WelcomePage(page);
        const introPage = new IntroPage(page);
        await welcomePage.__init__();
        await welcomePage.selectMemberStatus(true);
        await use(introPage);
    },

    introPageNonMember: async ({ page }, use) => {
        const welcomePage = new WelcomePage(page);
        const introPage = new IntroPage(page);
        await welcomePage.__init__();
        await welcomePage.selectMemberStatus(false);
        await use(introPage);
    },

    aboutYouPageMember: async ({ page }, use) => {
        const welcomePage = new WelcomePage(page);
        const aboutYouPage = new AboutYouPage(page);
        await welcomePage.__init__();
        await welcomePage.navigateToNextPage(true);
        await use(aboutYouPage);
    },

    aboutYouPageNonMember: async ({ page }, use) => {
        const welcomePage = new WelcomePage(page);
        const aboutYouPage = new AboutYouPage(page);
        await welcomePage.__init__();
        await welcomePage.navigateToNextPage(false);
        await use(aboutYouPage);
    },

    futureNeedsPage: async ({ page }, use) => {
        await use(new FutureNeedsPage(page));
    },

    framesAndLensesPage: async ({ page }, use) => {
        await use(new FramesAndLensesPage(page));
    },

    contactLensesPage: async ({ page }, use) => {
        await use(new ContactLensesPage(page));
    },

    visionCostsPage: async ({ page }, use) => {
        await use(new VisionCostsPage(page));
    },

    resultsPage: async ({ page }, use) => {
        await use(new ResultsPage(page));
    },

    progressBar: async ({ page }, use) => {
        await use(new ProgressBarSection(page));
    },
});

export { expect } from "@playwright/test"
