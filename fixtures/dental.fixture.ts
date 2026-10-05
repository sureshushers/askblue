import { test as base } from "@playwright/test"
import { WelcomePage } from "../pageobjects/dental/welcome.page"
import { IntroPage } from "../pageobjects/dental/intro.page"
import { FooterSection } from "../pageobjects/dental/footer.section"
import { AboutYouPage } from "../pageobjects/dental/aboutyou.page"
import { FutureNeedsPage } from "../pageobjects/dental/futureneeds.page"
import { DentalCostsPage } from "../pageobjects/dental/dentalcosts.page"
import { OrthodonticsPage } from "../pageobjects/dental/orthodontics.page"
import { ResultsPage } from "../pageobjects/dental/results.page"
import { ProgressBarSection } from "../pageobjects/shared/progressbar.section"

type DentalFixtures = {
    welcomePage: WelcomePage,
    footerSection: FooterSection,
    introPageMember: IntroPage,
    introPageNonMember: IntroPage,
    aboutYouPageMember: AboutYouPage,
    aboutYouPageNonMember: AboutYouPage,
    futureNeedsPage: FutureNeedsPage,
    dentalCostsPage: DentalCostsPage,
    orthodonticsPage: OrthodonticsPage,
    resultsPage: ResultsPage,
    progressBar: ProgressBarSection,
}

export const test = base.extend<DentalFixtures>({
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

    dentalCostsPage: async ({ page }, use) => {
        await use(new DentalCostsPage(page));
    },

    orthodonticsPage: async ({ page }, use) => {
        await use(new OrthodonticsPage(page));
    },

    resultsPage: async ({ page }, use) => {
        await use(new ResultsPage(page));
    },

    progressBar: async ({ page }, use) => {
        await use(new ProgressBarSection(page));
    },
});

export { expect } from "@playwright/test"
