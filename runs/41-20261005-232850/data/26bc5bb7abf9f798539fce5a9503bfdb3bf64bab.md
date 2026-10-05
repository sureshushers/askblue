# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/medical/designPdf2027.spec.ts >> DSN-42 Results PDF matches Figma "Print PDF_Basic_Employed PSHB_CLOSED"
- Location: tests/medical/designPdf2027.spec.ts:38:9

# Error details

```
Error: Design: "Save your results: Download" control

expect(locator).toBeVisible() failed

Locator: getByRole('link', { name: 'Download', exact: true }).or(getByRole('button', { name: 'Download', exact: true })).first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Design: "Save your results: Download" control with timeout 5000ms
  - waiting for getByRole('link', { name: 'Download', exact: true }).or(getByRole('button', { name: 'Download', exact: true })).first()

```

```yaml
- main:
  - link "Skip to Main Content":
    - /url: "#"
  - paragraph: AskBlue BCBS FEP Medical Plan Finder
  - navigation:
    - list:
      - listitem: About You
      - listitem: Current Needs
      - listitem: Future Needs
      - listitem: Prescriptions
      - listitem: Budget
      - listitem: Recommendation
  - paragraph: "We recommend:"
  - heading "FEP Blue Basic®" [level=1]:
    - text: FEP Blue Basic
    - superscript: ®
  - button "Start over the questions":
    - img "Start Over Icon"
    - text: Start Over
  - img "A blue circle with a white checkmark inside, symbolizing confirmation or completion."
  - heading "Your Results Are In!" [level=2]
  - paragraph: Based on your answers, we've found your best plan match. Check out your results below.
  - button "View or Edit Your Responses"
  - button "Print your Result PDF":
    - img "Download or Print Icon"
    - text: Print Your Results
  - heading "FEP Blue Basic Overview" [level=2]
  - paragraph: Coverage for you and one other person
  - paragraph: Your 2026 Premium
  - text: $313.84
  - paragraph: Bi-Weekly (Self + One)
  - paragraph: Enrollment code
  - text: 33C
  - paragraph: Enrollment code (Self + One)
  - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare."
  - heading "About FEP Blue Basic" [level=2]
  - paragraph: This plan is a great choice for those who want a flexible plan and are okay with paying a bit more monthly.
  - list:
    - listitem: No referrals needed for specialists
    - listitem: Flat copays for most services
  - heading "Download Plan Details" [level=3]
  - link "Download Icon 2026 BCBS FEP Blue Basic Brochure":
    - /url: https://www.fepblue.org/-/media/PDFs/Brochures/Standard-and-Basic-Postal-brochure-2026.pdf
    - img "Download Icon"
    - text: 2026 BCBS FEP Blue Basic Brochure
  - heading "All About Enrollment" [level=2]
  - separator
  - paragraph: Enrollment is currently closed, but you can still learn more about your plan options and the enrollment process below.
  - paragraph:
    - strong: Enrollment is currently closed unless you have a qualifying life event.
  - paragraph: Open Season typically runs from the second Monday in November to the second Monday in December each year.
  - text: Have a qualifying life event?
  - paragraph:
    - text: You can enroll now. As a
    - strong: USPS employee
    - text: of the
    - strong: U.S. Postal Service
    - text: ", use the following enrollment code for your recommended plan to enroll using OPM's postal enrollment system."
  - paragraph:
    - strong: FEP Blue Basic 33C
  - link "Enroll Through Your Agency":
    - /url: https://health-benefits.opm.gov/PSHB/
  - text: Frequently Asked Questions
  - paragraph: "Q: What is a Qualifying Life Event (QLE)?"
  - paragraph: "A: A qualifying life event enables you to change your plan outside of Open Season under certain circumstances, such as getting married, having a baby, getting divorced or a change in employment status."
  - paragraph: "Q: What is Open Season?"
  - paragraph: "A: Open Season is the annual enrollment period during which eligible federal employees, retirees, and annuitants can review, change, or enroll in, BCBS coverage. It typically runs from the second Monday in November to the second Monday in December."
  - paragraph: "Q: I'm already a member - do I need to re-enroll every year?"
  - paragraph: "A: No, your coverage will automatically carry over each year unless you decide to make a change."
  - paragraph:
    - text: Learn more on our
    - link "Enrollment FAQs":
      - /url: https://www.fepblue.org/faqs/faq-enrollment
    - text: page
  - img "Blue circle with white 'Rx' symbol in the center, commonly associated with prescriptions and pharmacy."
  - heading "Check Medication Coverage and Costs" [level=2]
  - paragraph:
    - text: Use our
    - link "Prescription Drug Cost Tool":
      - /url: https://www.fepblue.org/pilot/rx-cost-tool/search?defaultUY=true
    - text: to easily estimate what you'll owe at the pharmacy.
  - img "Icon of a doctor wearing a head mirror in a white silhouette on a blue circle background, symbolizing medical services or healthcare."
  - heading "Find Doctors in the Nation's Largest Network" [level=2]
  - paragraph:
    - text: "See if your doctor is in our network: Use our"
    - link "National Doctor and Hospital Finder tool":
      - /url: https://provider.fepblue.org/
    - text: now.
  - heading "Choosing the Right FEP Plan for You" [level=2]
  - paragraph: We've made choosing a plan easy. Below, you can explore an overview of your recommended plan or see what you'll owe with any plan option.
  - text: Recommended Plan Overview Out-of-Pocket Cost Options
  - heading "Each Plan Offers More Ways to Get the Coverage You Need" [level=2]
  - paragraph: "All plans include In-Network Care + Preferred Drug Coverage, plus:"
  - heading "FEP Blue Focus®" [level=2]:
    - text: FEP Blue Focus
    - superscript: ®
  - list:
    - listitem: Low Premiums
    - listitem: $10 per Visit for 10 Primary and/or Specialty Care Visits for Each Person on Your Plan
  - img "Best Match"
  - text: Best Match
  - heading "FEP Blue Basic®" [level=2]:
    - text: FEP Blue Basic
    - superscript: ®
  - list:
    - listitem: No Deductibles
    - listitem: Pay Mostly Copays
    - listitem: Non-Preferred Drug Coverage
  - heading "FEP Blue Standard®" [level=2]:
    - text: FEP Blue Standard
    - superscript: ®
  - list:
    - listitem: In-Network and Out-of-Network Care
    - listitem: Non-Preferred Drug Coverage
  - heading "All of Our Plans Include:" [level=2]
  - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare."
  - paragraph: Free Preventative Care From In-Network (Preferred) Providers
  - img "Blue circle with a white globe silhouette showing continents, suggesting a global theme."
  - paragraph: Worldwide Coverage
  - img "Icon of a doctor wearing a head mirror in a white silhouette on a blue circle background, symbolizing medical services or healthcare."
  - paragraph: Referral-Free Care from Specialists
  - img "A blue circle contains a white price tag icon with a dollar sign, suggesting a focus on cost or value."
  - paragraph: Wellness Rewards & Discounts
  - heading "Your Responses" [level=2]
  - separator
  - paragraph: To update your information, click the 'Edit' link next to the section you want to change.
  - link "Edit About You":
    - /url: "#"
    - text: Edit
  - heading "About You" [level=3]
  - list:
    - listitem: PSHB
    - listitem: Employed
    - listitem: Coverage for you and one other person
  - link "Edit Current Needs":
    - /url: "#"
    - text: Edit
  - heading "Current Needs" [level=3]
  - list:
    - listitem: No Medicare
    - listitem: No chronic condition
  - link "Edit Future Needs":
    - /url: "#"
    - text: Edit
  - heading "Future Needs" [level=3]
  - list:
    - listitem: See provider less than 10 times
    - listitem: No upcoming surgery
    - listitem: Not planning on giving birth
  - link "Edit Prescriptions":
    - /url: "#"
    - text: Edit
  - heading "Prescriptions" [level=3]
  - list:
    - listitem: Generic drugs
    - listitem: No specialty drugs
  - link "Edit Budget":
    - /url: "#"
    - text: Edit
  - heading "Budget" [level=3]
  - list:
    - listitem: Predictable costs and no deductible
  - heading "Good News! You're Eligible for Additional Coverage." [level=2]
  - separator
  - img "Icon showing a white tooth centered on a solid dark blue circle, symbolizing dental care or dentistry."
  - heading "AskBlue℠ BCBS FEP Dental Plan Finder®" [level=2]:
    - text: AskBlue℠ BCBS FEP Dental Plan Finder
    - superscript: ®
  - paragraph: Based on your responses, you’re eligible for supplemental dental coverage through the Federal Employees Dental and Vision Insurance Program, or FEDVIP.
  - paragraph: Whether you're looking for routine preventive cleanings and X-rays or more in-depth procedures like crowns or bridges, answer a few questions in our tool to see which of our dental plans best fits your oral care needs.
  - link "Find a Dental Plan":
    - /url: https://askblue.bcbsfepdental.com/
  - img "A pair of dark blue eyeglasses icon centered on a light blue circular background, conveying clarity, focus, or vision."
  - heading "AskBlue℠ BCBS FEP Vision Plan Finder®" [level=2]:
    - text: AskBlue℠ BCBS FEP Vision Plan Finder
    - superscript: ®
  - paragraph: Your answers show you’re eligible for supplemental vision coverage through the Federal Employees Dental and Vision Insurance Program, also known as FEDVIP.
  - paragraph: When exploring vision coverage, know that BCBS FEP Vision offers vision plans with comprehensive vision care exams, lens treatments and designer frames. Just answer a few questions to find the vision plan that’s right for you.
  - link "Find a Vision Plan":
    - /url: https://askblue.bcbsfepvision.com/
  - img "A woman in a casual grey top sits at a desk, focused on her smartphone, illuminated by a bright desk lamp. She appears thoughtful and engaged."
  - heading "Have a Question?" [level=2]
  - paragraph:
    - text: From your mobile phone, you can click-to-call the National Information Center at
    - link "1-800-411-BLUE (2583)":
      - /url: tel:18004112583
    - text: weekdays from 8 a.m. to 8 p.m. Eastern time.
  - link "Contact Us":
    - /url: https://www.fepblue.org/contact-us
  - button "Back to Top":
    - img "Back to Top Arrow"
- contentinfo:
  - link "Blue Cross Blue Shield Federal Employee Program Logo":
    - /url: https://www.fepblue.org/
    - img "Blue Cross Blue Shield Federal Employee Program Logo"
  - list:
    - listitem:
      - link "Facebook icon":
        - /url: https://www.facebook.com/fepblue
        - img "Facebook icon"
    - listitem:
      - link "Youtube icon":
        - /url: https://www.youtube.com/user/fepblue
        - img "Youtube icon"
    - listitem:
      - link "Instagram icon":
        - /url: https://www.instagram.com/fepblue/
        - img "Instagram icon"
    - listitem:
      - link "Linkedin icon":
        - /url: https://www.linkedin.com/company/fepblue/
        - img "Linkedin icon"
  - list:
    - listitem:
      - link "fepblue.org":
        - /url: https://www.fepblue.org/
    - listitem:
      - link "Benefit Plans":
        - /url: https://www.fepblue.org/our-plans/benefits-plan-overview
    - listitem:
      - link "Contact Us":
        - /url: https://www.fepblue.org/contact-us
    - listitem:
      - link "Terms & Privacy":
        - /url: https://www.fepblue.org/legal/terms-privacy
    - listitem:
      - link "Rights & Responsibilities":
        - /url: https://www.fepblue.org/legal/rights-responsibilities
    - listitem:
      - link "Policies & Guidelines":
        - /url: https://www.fepblue.org/legal/policies-guidelines
  - separator
  - paragraph: "This is a summary of the features of the Blue Cross and Blue Shield Service Benefit Plan. Before making a final decision, please read the Plan's Federal Employees Health Benefits Program brochures (FEP Blue Standard® and FEP Blue Basic®: RI 71-005; FEP Blue Focus®: RI 71-017) and the Postal Service Health Benefits Program brochures (FEP Blue Standard® and FEP Blue Basic®: RI 71-020; FEP Blue Focus®: RI 71-025). All benefits are subject to the definitions, limitations and exclusions set forth in the brochures."
  - paragraph: The FEP Medicare Prescription Drug Program (MPDP) is a prescription drug plan with a Medicare contract. Enrollment in MPDP depends on contract renewal.
  - paragraph: The Blue Cross and Blue Shield Service Benefit Plan complies with applicable Federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability, or sex.
  - paragraph: Para obtener asistencia en español, llame al servicio de atención al cliente al número que aparece en su tarjeta de identificación.
  - paragraph: 請撥打您 ID 卡上的客服號碼以尋求中文協助。
  - paragraph:
    - superscript: ©
    - text: 2026 Blue Cross Blue Shield Association. All rights reserved.
```

# Test source

```ts
  32  |         .map(s => ({ source: s, text: item[s]! }));
  33  | }
  34  | 
  35  | function describeDesign(item: DesignText): string {
  36  |     if (typeof item === 'string') return item;
  37  |     return designOptions(item).map(o => `${sourceNames[o.source!]}: "${o.text}"`).join(' | ');
  38  | }
  39  | 
  40  | /**
  41  |  * The items `matches` can't find. For items where the sources differ, records which
  42  |  * source's wording was found.
  43  |  */
  44  | function missingDesign(items: DesignText[], matches: (expected: string) => boolean, area: string): DesignText[] {
  45  |     const missing: DesignText[] = [];
  46  |     for (const item of items) {
  47  |         const options = designOptions(item);
  48  |         if (!options.length) continue;
  49  |         const hit = options.find(o => matches(o.text));
  50  |         if (!hit) missing.push(item);
  51  |         else if (typeof item !== 'string' && Object.keys(item).length > 1) {
  52  |             test.info().annotations.push({ type: 'design-source', description: `${area}: matches ${sourceNames[hit.source!]} - "${hit.text}"` });
  53  |         }
  54  |     }
  55  |     return missing;
  56  | }
  57  | 
  58  | /** Smooths over typography the design and the DOM render differently. */
  59  | export function normalize(text: string): string {
  60  |     return text
  61  |         .replace(/[‘’ʼ]/g, "'")
  62  |         .replace(/[“”]/g, '"')
  63  |         .replace(/[–—]/g, '-')
  64  |         .replace(/[®℠™]|\bSM\b/g, '')
  65  |         .replace(/ /g, ' ')
  66  |         .replace(/\s+/g, ' ')
  67  |         .trim();
  68  | }
  69  | 
  70  | async function visibleText(scope: Page | Locator): Promise<string> {
  71  |     const root = 'locator' in scope && 'goto' in scope ? (scope as Page).locator('body') : (scope as Locator);
  72  |     return normalize(await root.innerText());
  73  | }
  74  | 
  75  | /** Soft-asserts every string appears in the scope's visible text; reports all misses at once. */
  76  | export async function expectDesignText(scope: Page | Locator, area: string, expected: DesignText[]) {
  77  |     const text = await visibleText(scope);
  78  |     const missing = missingDesign(expected, e => text.includes(normalize(e)), area).map(describeDesign);
  79  |     expect.soft(missing, `${area}: design text not found on the page`).toEqual([]);
  80  | }
  81  | 
  82  | /** Soft-asserts none of the strings appear (e.g. a section the design leaves out). */
  83  | export async function expectNoDesignText(scope: Page | Locator, area: string, unexpected: string[]) {
  84  |     const text = await visibleText(scope);
  85  |     const present = unexpected.filter(e => text.includes(normalize(e)));
  86  |     expect.soft(present, `${area}: text the design does not include was found`).toEqual([]);
  87  | }
  88  | 
  89  | /**
  90  |  * Checks a comparison table row by row: the row is found by its label and each
  91  |  * expected cell value must appear in that row. Rows that can't be found are reported too.
  92  |  */
  93  | export async function expectDesignTable(page: Page, area: string, rows: Record<string, DesignText[]>) {
  94  |     const problems: string[] = [];
  95  |     for (const [label, cells] of Object.entries(rows)) {
  96  |         const row = page.getByRole('row').filter({ hasText: label }).first();
  97  |         if (!(await row.isVisible())) { problems.push(`row missing: "${label}"`); continue; }
  98  |         const text = normalize(await row.innerText());
  99  |         // Tables compare data, not punctuation: drop the trailing full stop so "You pay nothing."
  100 |         // matches "You pay nothing" and "over $150." matches a footnoted "over $1501".
  101 |         for (const cell of missingDesign(cells, c => text.includes(normalize(c).replace(/\.$/, '')), `${area} "${label}"`)) {
  102 |             problems.push(`"${label}" row missing: ${typeof cell === 'string' ? `"${cell}"` : describeDesign(cell)}`);
  103 |         }
  104 |     }
  105 |     expect.soft(problems, `${area}: table does not match the design`).toEqual([]);
  106 | }
  107 | 
  108 | /** Wipes the saved answers the sites resume from, so a test can start a fresh flow. */
  109 | export async function resetSession(page: Page) {
  110 |     await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  111 |     await page.context().clearCookies();
  112 | }
  113 | 
  114 | /** The design's "Save your results:" Download and Print controls. */
  115 | export function saveResultsControl(page: Page, name: 'Download' | 'Print'): Locator {
  116 |     return page.getByRole('link', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).first();
  117 | }
  118 | 
  119 | /** The design's "Email your results to yourself" modal. */
  120 | export function emailModal(page: Page): Locator {
  121 |     return page.getByRole('dialog').filter({ hasText: 'Email your results to yourself' });
  122 | }
  123 | 
  124 | /**
  125 |  * Clicks the design's Download control and returns the downloaded PDF. If the
  126 |  * email modal opens first, it is filled in and submitted. Fails the test if the
  127 |  * control is missing or nothing is downloaded.
  128 |  */
  129 | export async function downloadResultsPdf(page: Page): Promise<Buffer> {
  130 |     const download = page.waitForEvent('download', { timeout: 20_000 });
  131 |     download.catch(() => {}); // reported below via `await download`; avoids an unhandled rejection if we fail earlier
> 132 |     await expect(saveResultsControl(page, 'Download'), 'Design: "Save your results: Download" control').toBeVisible();
      |                                                                                                         ^ Error: Design: "Save your results: Download" control
  133 |     await saveResultsControl(page, 'Download').click();
  134 | 
  135 |     const modal = emailModal(page);
  136 |     if (await modal.isVisible({ timeout: 2_000 }).catch(() => false)) {
  137 |         await modal.getByLabel(/First Name/).fill('Test');
  138 |         await modal.getByLabel(/Last Name/).fill('Automation');
  139 |         await modal.getByLabel(/Email Address/).fill('askblue.automation@example.com');
  140 |         await modal.getByRole('button', { name: 'Submit' }).click();
  141 |     }
  142 | 
  143 |     const file = await download;
  144 |     expect(file.suggestedFilename(), 'Downloaded results should be a PDF').toMatch(/\.pdf$/i);
  145 |     const fs = await import('fs/promises');
  146 |     const buffer = await fs.readFile(await file.path());
  147 |     expect(buffer.subarray(0, 5).toString(), 'File content should be a PDF').toBe('%PDF-');
  148 |     return buffer;
  149 | }
  150 | 
  151 | /** Plain text and page count of a PDF; text normalized the same way as page text. */
  152 | export async function readPdf(buffer: Buffer): Promise<{ text: string; pages: number }> {
  153 |     // Import the library entry directly: pdf-parse's index runs a debug self-test when loaded as a script.
  154 |     const { default: pdfParse } = await import('pdf-parse/lib/pdf-parse.js' as string);
  155 |     const parsed = await pdfParse(buffer);
  156 |     return { text: normalize(parsed.text), pages: parsed.numpages };
  157 | }
  158 | 
  159 | /** Plain text of a PDF, normalized the same way as page text. */
  160 | export async function pdfText(buffer: Buffer): Promise<string> {
  161 |     return (await readPdf(buffer)).text;
  162 | }
  163 | 
  164 | /**
  165 |  * PDF text layers add or drop spaces at line breaks ("Enrollment Code133"), so PDF
  166 |  * checks compare with all whitespace removed.
  167 |  */
  168 | const squash = (text: string) => normalize(text).replace(/\s+/g, '');
  169 | 
  170 | /** Soft-asserts every string appears in the PDF text. */
  171 | export function expectPdfText(text: string, area: string, expected: DesignText[]) {
  172 |     const pdf = squash(text);
  173 |     const missing = missingDesign(expected, e => pdf.includes(squash(e)), area).map(describeDesign);
  174 |     expect.soft(missing, `${area}: design text not found in the PDF`).toEqual([]);
  175 | }
  176 | 
  177 | /** Soft-asserts none of the strings appear in the PDF text. */
  178 | export function expectNoPdfText(text: string, area: string, unexpected: string[]) {
  179 |     const pdf = squash(text);
  180 |     const present = unexpected.filter(e => pdf.includes(squash(e)));
  181 |     expect.soft(present, `${area}: text the design does not include was found in the PDF`).toEqual([]);
  182 | }
  183 | 
  184 | /** Soft-asserts none of the codes appear as a standalone value (not part of a longer number). */
  185 | export function expectNoPdfCodes(text: string, area: string, codes: string[]) {
  186 |     const present = codes.filter(c => new RegExp(`(?<![0-9])${c}(?![0-9])`).test(text));
  187 |     expect.soft(present, `${area}: codes that don't belong in this PDF were found`).toEqual([]);
  188 | }
  189 | 
  190 | /**
  191 |  * Checks a table in the PDF row by row: rows are looked up in order after the table's
  192 |  * heading (`after`), each row's text runs from its label to the next row's label, and
  193 |  * every expected cell must appear in that stretch.
  194 |  */
  195 | export function expectPdfTable(text: string, area: string, rows: Record<string, string[]>, after?: string) {
  196 |     const pdf = squash(text);
  197 |     const labels = Object.keys(rows);
  198 |     let from = after ? Math.max(pdf.indexOf(squash(after)), 0) : 0;
  199 |     const starts = labels.map(label => {
  200 |         const at = pdf.indexOf(squash(label), from);
  201 |         if (at >= 0) from = at + squash(label).length;
  202 |         return at;
  203 |     });
  204 |     const problems: string[] = [];
  205 |     labels.forEach((label, i) => {
  206 |         if (starts[i] < 0) { problems.push(`row missing: "${label}"`); return; }
  207 |         const next = starts.filter(s => s > starts[i]).sort((a, b) => a - b)[0] ?? pdf.length;
  208 |         const row = pdf.slice(starts[i] + squash(label).length, next);
  209 |         for (const cell of rows[label]) {
  210 |             if (!row.includes(squash(cell).replace(/\.$/, ''))) problems.push(`"${label}" row missing: "${cell}"`);
  211 |         }
  212 |     });
  213 |     expect.soft(problems, `${area}: table does not match the design`).toEqual([]);
  214 | }
  215 | 
  216 | /** Soft-asserts the markers appear in the PDF in the given (design) order. */
  217 | export function expectPdfOrder(text: string, area: string, markers: string[]) {
  218 |     const pdf = squash(text);
  219 |     const found = markers.map(m => ({ m, at: pdf.indexOf(squash(m)) })).filter(x => x.at >= 0);
  220 |     const outOfOrder = found.filter((x, i) => i > 0 && x.at < found[i - 1].at).map(x => `"${x.m}" comes before "${found[found.indexOf(x) - 1].m}"`);
  221 |     expect.soft(outOfOrder, `${area}: sections are not in the design order`).toEqual([]);
  222 | }
  223 | 
  224 | /** What follows each "Best Match" badge in the PDF, matched against the plan names. */
  225 | export function pdfBestMatches(text: string, names: string[]): string[] {
  226 |     const pdf = squash(text);
  227 |     const badge = squash('Best Match');
  228 |     const out: string[] = [];
  229 |     for (let at = pdf.indexOf(badge); at >= 0; at = pdf.indexOf(badge, at + 1)) {
  230 |         const after = pdf.slice(at + badge.length);
  231 |         out.push(names.find(n => after.startsWith(squash(n))) ?? `(not followed by a plan name: "${after.slice(0, 30)}")`);
  232 |     }
```