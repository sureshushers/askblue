import fs from "fs"
import path from "path"
import { test, expect } from "../../fixtures/medical.fixture"
import pdf from "../../test-data/design2027/pdf/medical.json"
import rates from "../../test-data/medical.rates.json"
import { toSummary, isOpenSeason, type Member, type Plan } from "./design2027.flow"
import {
    downloadResultsPdf, readPdf, expectPdfText, expectNoPdfText, expectNoPdfCodes,
    expectPdfTable, expectPdfOrder, pdfBestMatches,
} from "../../utils/design"

/**
 * DSN-42: the downloaded results PDF vs the Figma "Print PDF" frames, one test per frame
 * (plan x member type x Open/Closed Season). Expected content: test-data/design2027/pdf/medical.json.
 * Premiums and enrollment codes come from test-data/medical.rates.json (the design shows
 * $XXX.XX and wrong codes - see designDefects in the data file).
 *
 * Live (default): runs the flow for the frame, downloads the PDF and checks it. Only frames
 * for the current season run, since the site shows Open or Closed Season content by date.
 *
 * Files: set PDF_DESIGN_DIR to check PDFs you already have instead, e.g. ones exported from
 * staging. Each frame looks for <PDF_DESIGN_DIR>/medical/<frame>.pdf, e.g.
 * "Basic_Retired PSHB_CLOSED.pdf"; frames without a file are skipped.
 *
 *   npx playwright test --project=medical --grep @DesignPdf
 *   PDF_DESIGN_DIR=./pdfs npx playwright test --project=medical --grep @DesignPdf
 */

// Design tests are paused for now - they all show as skipped. Set RUN_DESIGN_TESTS=1 to run them.
test.skip(!process.env.RUN_DESIGN_TESTS, 'Design tests are paused (set RUN_DESIGN_TESTS=1 to run them)');

type Rates = Record<string, Record<string, Record<string, { code: string; biweekly: string }>>>;
type Frame = (typeof pdf.frames)[number] & { liveFlow?: boolean };

const pdfDir = process.env.PDF_DESIGN_DIR;
const planNames = Object.values(pdf.plans).map(p => p.name);
const allCodes = Object.values(rates as unknown as Rates).filter(v => typeof v === 'object')
    .flatMap(program => Object.values(program).flatMap(plan => Object.values(plan).map(c => c.code)));

for (const frame of pdf.frames as Frame[]) {
    test(`DSN-42 Results PDF matches Figma "Print PDF_${frame.frame}"`, { tag: ['@Design2027', '@DSN-42', '@DesignPdf', '@Medical'] }, async ({ page }) => {
        let buffer: Buffer;
        if (pdfDir) {
            const file = path.join(pdfDir, 'medical', `${frame.frame}.pdf`);
            test.skip(!fs.existsSync(file), `No PDF at ${file}`);
            buffer = fs.readFileSync(file);
        } else {
            test.skip(frame.liveFlow === false, 'The flow never recommends Focus with Medicare (designDefects PDF-D6); check this frame from a file');
            test.skip((frame.season === 'open') !== isOpenSeason(), `${frame.season === 'open' ? 'Open' : 'Closed'} Season PDF; the site shows ${isOpenSeason() ? 'Open' : 'Closed'} Season content today`);
            await toSummary(page, frame.member as Member, frame.plan as Plan);
            buffer = await downloadResultsPdf(page);
        }
        const { text, pages } = await readPdf(buffer);
        checkPdf(text, pages, frame);
    });
}

function checkPdf(text: string, pages: number, frame: Frame) {
    const member = pdf.members[frame.member as Member];
    const plan = pdf.plans[frame.plan as Plan];
    const rate = (rates as unknown as Rates)[member.program][frame.plan].selfAndOne;
    const about = (pdf.about as Record<string, Record<string, string[]>>)[member.about][frame.plan];
    const mpdp = member.mpdp ? pdf.mpdp[member.mpdp as 'fehb' | 'pshb'] : null;
    const open = frame.season === 'open';
    const howToEnroll = open ? member.howToEnroll : `${pdf.enrollment.closedQlePrefix} ${member.howToEnroll}`;

    expect.soft(pages, 'Page count should match the design frame').toBe(member.pages);
    expectPdfText(text, 'Page header', [pdf.pageHeader]);

    expectPdfText(text, 'Overview', [
        ...pdf.overview, plan.name, `${plan.name} Overview`,
        rate.biweekly, `Enrollment Code ${rate.code}`, ...about, plan.brochure,
    ]);

    expectPdfText(text, `Enrollment (${open ? 'Open' : 'Closed'} Season)`, [
        pdf.enrollment.heading, ...(open ? pdf.enrollment.open : pdf.enrollment.closed),
        howToEnroll, `${plan.name} ${rate.code}`, ...member.enrollActions, ...pdf.enrollment.tools,
    ]);
    expectNoPdfText(text, `Enrollment (${open ? 'Open' : 'Closed'} Season)`, open
        ? ['Enrollment is currently closed']
        : ['Open Season is here!', 'Enrolling is easy.', 'How to Enroll']);
    expectNoPdfCodes(text, 'Enrollment codes', allCodes.filter(c => c !== rate.code));

    expectPdfText(text, 'Choosing the Right Plan', pdf.choosingPlan);

    expectPdfText(text, 'Out-of-pocket costs', [pdf.costTable.intro, ...pdf.costTable.footnotes, plan.learnMore]);
    expectPdfTable(text, `Out-of-pocket costs (${member.program.toUpperCase()})`, (pdf.costTable as unknown as Record<string, Record<string, string[]>>)[member.program], pdf.costTable.intro);
    expectNoPdfText(text, 'Out-of-pocket costs', Object.values(pdf.plans).filter(p => p !== plan).map(p => p.learnMore));

    if (mpdp) {
        expectPdfText(text, 'MPDP', [mpdp.heading, pdf.mpdp.intro, ...mpdp.columns, pdf.mpdp.note, pdf.mpdp.link]);
        expectPdfTable(text, 'MPDP', mpdp.rows, mpdp.heading);
    } else {
        expectNoPdfText(text, 'MPDP', ['Take a Closer Look at FEP Medicare Prescription Drug Program']);
    }

    expectPdfText(text, 'Your Responses', [
        pdf.responses.heading, pdf.responses.intro, ...pdf.responses.sections, ...member.aboutYou, member.medicare,
    ]);
    expectPdfText(text, 'Good News', pdf.goodNews);
    expectPdfText(text, 'Help', pdf.help);
    expectPdfText(text, 'Disclaimer', pdf.disclaimer);

    expect.soft(pdfBestMatches(text, planNames), `"Best Match" should only mark ${plan.name}`)
        .toEqual(pdfBestMatches(text, planNames).map(() => plan.name));

    expectPdfOrder(text, 'Page order', [
        'We recommend:', `${plan.name} Overview`, pdf.enrollment.heading, pdf.choosingPlan[0],
        pdf.costTable.intro, ...(mpdp ? [mpdp.heading] : []), pdf.responses.heading, pdf.goodNews[0], pdf.help[0],
    ]);
}
