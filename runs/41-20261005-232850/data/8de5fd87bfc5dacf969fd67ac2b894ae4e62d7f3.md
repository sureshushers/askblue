# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/dental/design2027.spec.ts >> DSN-42 Downloaded PDF has the recommended plan, 2027 premium and key sections
- Location: tests/dental/design2027.spec.ts:177:5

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
  - img "FEDVIP Dental Logo"
  - paragraph: AskBlue BCBS FEP Dental Plan Finder
  - navigation:
    - list:
      - listitem: About You
      - listitem: Future Needs
      - listitem: Dental Costs
      - listitem: Orthodontics
      - listitem: Recommendation
  - paragraph: "We recommend:"
  - heading "Standard Option" [level=1]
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
  - heading "Standard Option Overview" [level=2]
  - paragraph: Coverage for you and one other person
  - text: "Your 2026 Premium: $22.99 Bi-weekly (Self + 1)"
  - img "A blue circle contains a white price tag icon with a dollar sign, suggesting a focus on cost or value."
  - heading "Exclusive Health & Wellness Savings for Members" [level=2]
  - paragraph:
    - text: With
    - link "Blue365":
      - /url: https://www.blue365deals.com/FEP/
    - text: ®, you get discounts on everything from electric toothbrushes and teeth whitening products to gym memberships and more.
  - img "Icon showing a white tooth centered on a solid dark blue circle, symbolizing dental care or dentistry."
  - heading "About Standard Option" [level=2]
  - paragraph: Great for people who mostly need routine checkups, cleanings and occasional fillings – and want to save with a lower monthly premium.
  - list:
    - listitem: Coverage for basic, intermediate and major services with a $1,500 annual maximum per person when you see an in-network dentist
    - listitem: Coverage for orthodontic services with a $2,500 lifetime maximum per person when you see an in-network orthodontist
  - heading "Download Plan Details" [level=3]
  - link "Download Icon 2026 BCBS FEP Dental Brochure":
    - /url: https://www.fepblue.org/-/media/FEPBlue-Sitecore-10-Media/PDFs/Brochures/Blue-Cross-Blue-Shield-FEP-Dental-2026.pdf
    - img "Download Icon"
    - text: 2026 BCBS FEP Dental Brochure
  - heading "All About Enrollment" [level=2]
  - separator
  - paragraph: Enrollment is currently closed, but you can still learn more about your plan options and the enrollment process below.
  - paragraph:
    - strong: Enrollment is currently closed unless you have a qualifying life event.
  - paragraph: Open Season typically runs from the second Monday in November to the second Monday in December each year.
  - text: Have a Qualifying Life Event?
  - paragraph:
    - text: You can enroll now. As
    - strong: an active federal employee
    - text: ", you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Dental."
  - paragraph:
    - text: Visit
    - link "BENEFEDS.gov":
      - /url: https://www.benefeds.gov
    - text: Or click-to-call
    - link "1-877-888-FEDS (3337)":
      - /url: tel:18778883337
      - strong: 1-877-888-FEDS
      - text: (3337)
    - text: "(TTY: 711) from your mobile phone International: 1-571-730-5942"
  - paragraph: Select Federal Employees Dental and Vision Insurance Program (FEDVIP), your eligibility group and then follow the instructions to enroll.
  - text: Frequently Asked Questions
  - paragraph: "Q: What is a Qualifying Life Event (QLE)?"
  - paragraph: "A: A qualifying life event enables you to change your plan outside of Open Season under certain circumstances, such as getting married, having a baby, getting divorced or a change in employment status."
  - paragraph: "Q: What is Open Season?"
  - paragraph: "A: Open Season is the annual period during which those eligible for FEDVIP can enroll in, change or cancel their coverage. It typically runs from the second Monday in November through the second Monday in December."
  - paragraph: "Q: What age can I cover my dependents?"
  - paragraph: "A: The dependent age rule is set by OPM. Dependents of federal employees are covered up to age 22 (23 if in school). Dependents of retired uniformed service members are covered up to age 21 (23 if in school). Under certain circumstances, coverage may continue for disabled children 22 or older who are incapable of self-support."
  - paragraph:
    - text: Learn More About the
    - link "Enrollment Process":
      - /url: https://www.bcbsfepdental.com/howToEnroll
  - img "White tooth icon centered on a blue circle background, representing dental or oral health."
  - heading "See if Your Dentist is in Our Network" [level=2]
  - paragraph:
    - text: Use our
    - link "Find a Dentist tool":
      - /url: https://www.bcbsfepdental.com/findADentist
    - text: to search our directory of in-network dentists.
  - heading "Explore Your Plan Options" [level=2]
  - paragraph: Based on your responses, we've highlighted your best plan match. Below, you can explore the out-of-pocket costs for each plan option.
  - table "Dental plan benefit comparison chart":
    - caption: Dental plan benefit comparison chart
    - rowgroup:
      - row "Best MatchBest Match":
        - cell
        - columnheader
        - columnheader "Best MatchBest Match":
          - img "Best Match"
          - text: Best Match
    - rowgroup:
      - row "High Option Standard Option":
        - cell
        - columnheader "High Option"
        - columnheader "Standard Option"
    - rowgroup:
      - row "In-Network Out-Of-Network In-Network Out-Of-Network":
        - rowheader
        - columnheader "In-Network":
          - paragraph:
            - strong: In-Network
        - columnheader "Out-Of-Network":
          - paragraph:
            - strong: Out-Of-Network
        - columnheader "In-Network":
          - paragraph:
            - strong: In-Network
        - columnheader "Out-Of-Network":
          - paragraph:
            - strong: Out-Of-Network
    - rowgroup:
      - row "Class A (Basic) Services E.g., exams, preventive cleanings, X-rays, sealants You pay nothing You pay 10% You pay nothing You pay 40%":
        - rowheader "Class A (Basic) Services E.g., exams, preventive cleanings, X-rays, sealants":
          - strong: Class A (Basic) Services
          - text: E.g., exams, preventive cleanings, X-rays, sealants
        - cell "You pay nothing":
          - text: You pay
          - strong: nothing
        - cell "You pay 10%":
          - text: You pay
          - strong: 10%
        - cell "You pay nothing":
          - text: You pay
          - strong: nothing
        - cell "You pay 40%":
          - text: You pay
          - strong: 40%
      - row "Class B (Intermediate) Services E.g., oral surgery, fillings, deep cleanings You pay 30% You pay 40% You pay 45% You pay 60%":
        - rowheader "Class B (Intermediate) Services E.g., oral surgery, fillings, deep cleanings":
          - strong: Class B (Intermediate) Services
          - text: E.g., oral surgery, fillings, deep cleanings
        - cell "You pay 30%":
          - text: You pay
          - strong: 30%
        - cell "You pay 40%":
          - text: You pay
          - strong: 40%
        - cell "You pay 45%":
          - text: You pay
          - strong: 45%
        - cell "You pay 60%":
          - text: You pay
          - strong: 60%
      - row "Class C (Major) Services E.g., crowns, bridges, implants, root canals, dentures You pay 50% You pay 60% You pay 65% You pay 80%":
        - rowheader "Class C (Major) Services E.g., crowns, bridges, implants, root canals, dentures":
          - strong: Class C (Major) Services
          - text: E.g., crowns, bridges, implants, root canals, dentures
        - cell "You pay 50%":
          - text: You pay
          - strong: 50%
        - cell "You pay 60%":
          - text: You pay
          - strong: 60%
        - cell "You pay 65%":
          - text: You pay
          - strong: 65%
        - cell "You pay 80%":
          - text: You pay
          - strong: 80%
      - row "Class D (Orthodontic) Services Adults & children We pay 50% up to $3,500 lifetime maximum per person We pay 50% up to $3,500 lifetime maximum per person We pay 50% up to $2,500 lifetime maximum per person We pay 50% up to $1,250 lifetime maximum per person":
        - rowheader "Class D (Orthodontic) Services Adults & children":
          - strong: Class D (Orthodontic) Services
          - text: Adults & children
        - cell "We pay 50% up to $3,500 lifetime maximum per person":
          - text: We pay
          - strong: 50%
          - text: up to
          - strong: $3,500
          - text: lifetime maximum per person
        - cell "We pay 50% up to $3,500 lifetime maximum per person":
          - text: We pay
          - strong: 50%
          - text: up to
          - strong: $3,500
          - text: lifetime maximum per person
        - cell "We pay 50% up to $2,500 lifetime maximum per person":
          - text: We pay
          - strong: 50%
          - text: up to
          - strong: $2,500
          - text: lifetime maximum per person
        - cell "We pay 50% up to $1,250 lifetime maximum per person":
          - text: We pay
          - strong: 50%
          - text: up to
          - strong: $1,250
          - text: lifetime maximum per person
      - row "Annual Deductible for Class A, B & C Services Does not apply to Class D (Orthodontics) You pay no deductible You pay $50 per person You pay no deductible You pay $75 per person":
        - rowheader "Annual Deductible for Class A, B & C Services Does not apply to Class D (Orthodontics)":
          - strong: Annual Deductible for Class A, B & C Services
          - text: Does not apply to Class D (Orthodontics)
        - cell "You pay no deductible":
          - text: You pay
          - strong: no deductible
        - cell "You pay $50 per person":
          - text: You pay
          - strong: $50
          - text: per person
        - cell "You pay no deductible":
          - text: You pay
          - strong: no deductible
        - cell "You pay $75 per person":
          - text: You pay
          - strong: $75
          - text: per person
      - row "Annual Maximum Benefits for Class A, B & C Services Does not apply to Class D (Orthodontics) No benefit limit We pay up to $3,000 per person We pay up to $1,500 per person We pay up to $750 per person":
        - rowheader "Annual Maximum Benefits for Class A, B & C Services Does not apply to Class D (Orthodontics)":
          - strong: Annual Maximum Benefits for Class A, B & C Services
          - text: Does not apply to Class D (Orthodontics)
        - cell "No benefit limit":
          - strong: No benefit limit
        - cell "We pay up to $3,000 per person":
          - text: We pay up to
          - strong: $3,000
          - text: per person
        - cell "We pay up to $1,500 per person":
          - text: We pay up to
          - strong: $1,500
          - text: per person
        - cell "We pay up to $750 per person":
          - text: We pay up to
          - strong: $750
          - text: per person
  - link "Learn More About Our Plan Options":
    - /url: https://www.bcbsfepdental.com/home
  - heading "Your Responses" [level=2]
  - separator
  - paragraph: To update your information, click the 'Edit' link next to the section you want to change.
  - link "Edit About You":
    - /url: "#"
    - text: Edit
  - heading "About You" [level=3]
  - list:
    - listitem: Federal employee
    - listitem: "ZIP Code: 60611"
    - listitem: Coverage for you and one other person
  - link "Edit Future Needs":
    - /url: "#"
    - text: Edit
  - heading "Future Needs" [level=3]
  - list:
    - listitem: None
  - link "Edit Dental Costs":
    - /url: "#"
    - text: Edit
  - heading "Dental Costs" [level=3]
  - list:
    - listitem: Maximum annual coverage of $1,500 per person
    - listitem: 1 out of 7 for My family would rather pay a higher premium
    - listitem: 1 out of 7 for My family wants the flexibility of seeing out-of-network providers
  - link "Edit Orthodontics":
    - /url: "#"
    - text: Edit
  - heading "Orthodontics" [level=3]
  - list:
    - listitem: Lifetime maximum of $2,500 per person
  - heading "Good News! You're Eligible for Additional Coverage." [level=2]
  - separator
  - img "A pair of dark blue eyeglasses icon centered on a light blue circular background, conveying clarity, focus, or vision."
  - heading "AskBlue℠ BCBS FEP Vision Plan Finder®" [level=2]:
    - text: AskBlue℠ BCBS FEP Vision Plan Finder
    - superscript: ®
  - paragraph: Your answers show you’re eligible for supplemental vision coverage through the Federal Employees Dental and Vision Insurance Program, also known as FEDVIP.
  - paragraph: When exploring vision coverage, know that BCBS FEP Vision offers vision plans with comprehensive vision care exams, lens treatments and designer frames. Just answer a few questions to find the vision plan that’s right for you.
  - link "Find a Vision Plan":
    - /url: https://askblue.bcbsfepvision.com/
  - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare."
  - heading "AskBlue℠ FEP Medical Plan Finder®" [level=2]:
    - text: AskBlue℠ FEP Medical Plan Finder
    - superscript: ®
  - paragraph: According to your answers, you’re also eligible for medical coverage from the Blue Cross and Blue Shield Service Benefit Plan, also known as the Federal Employee Program.
  - paragraph: From regular checkups and exams to testing and procedures, everyone’s medical needs are different. After you answer a few questions, we’ll find the right BCBS FEP medical plan for your needs.
  - link "Find a Medical Plan":
    - /url: https://askblue.fepblue.org/
  - img "A woman in a white polka-dot blouse smiles while talking on the phone, seated in a wicker chair."
  - heading "Have a Question?" [level=2]
  - paragraph:
    - text: From your mobile phone, you can click-to-call us at
    - link "1-855-504-BLUE (2583)":
      - /url: tel:18555042583
    - text: "(TTY: 711) 8 a.m. to 8 p.m. ET, Mon.-Fri."
  - link "Contact Us":
    - /url: https://www.bcbsfepdental.com/contactUs
  - button "Back to Top":
    - img "Back to Top Arrow"
- contentinfo:
  - link "BlueCross BlueShield FEP Dental Home":
    - /url: https://bcbsfepdental.com/
    - img "BlueCross BlueShield FEP Dental Home"
  - img "FEDVIP logo"
  - list:
    - listitem:
      - link "bcbsfepdental.com":
        - /url: https://bcbsfepdental.com/
    - listitem:
      - link "Plan Options":
        - /url: https://www.bcbsfepdental.com/benefits
    - listitem:
      - link "Contact Us":
        - /url: https://www.bcbsfepdental.com/contactUs
    - listitem:
      - link "Policies":
        - /url: https://www.bcbsfepdental.com/privacyPolicies
  - separator
  - paragraph: This is a summary of the many features and benefits of BCBS FEP Dental®. For a complete description, please view the benefit brochure.
  - paragraph: The Blue Cross® and Blue Shield® words and symbols and BCBS FEP Dental® are all trademarks owned by Blue Cross Blue Shield Association.
  - paragraph: The Blue Cross Blue Shield Association is an association of independent, locally operated Blue Cross and Blue Shield companies.
  - paragraph:
    - superscript: ©
    - text: 2026 Blue Cross Blue Shield Association. All rights reserved.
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