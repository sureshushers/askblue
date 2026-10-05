# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/medical/design2027.spec.ts >> DSN-16 Overview card shows 2027 premium, coverage sentence, enrollment code and 2027 brochure
- Location: tests/medical/design2027.spec.ts:114:5

# Error details

```
Error: FEP Blue Focus overview: design text not found on the page

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   "Coverage for you and one other person.",
+   "Your 2027 Premium",
+   "Bi-weekly (Self + One)",
+   "Enrollment Code",
+   "2027 BCBS FEP Blue Focus Brochure",
+ ]
```

```
Error: FEP Blue Basic overview: design text not found on the page

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   "Coverage for you and one other person.",
+   "Your 2027 Premium",
+   "Bi-weekly (Self + One)",
+   "Enrollment Code",
+   "2027 BCBS FEP Blue Basic Brochure",
+ ]
```

```
Error: FEP Blue Standard overview: design text not found on the page

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   "Coverage for you and one other person.",
+   "Your 2027 Premium",
+   "Bi-weekly (Self + One)",
+   "Enrollment Code",
+   "2027 BCBS FEP Blue Standard Brochure",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=f5e2]:
  - main [ref=f5e3]:
    - generic [ref=f5e4]:
      - link "Skip to Main Content" [ref=f5e5] [cursor=pointer]:
        - /url: "#"
      - paragraph [ref=f5e7]: AskBlue BCBS FEP Medical Plan Finder
      - navigation [ref=f5e8]:
        - list [ref=f5e9]:
          - listitem [ref=f5e10] [cursor=pointer]:
            - generic [ref=f5e11]: About You
          - listitem [ref=f5e12] [cursor=pointer]:
            - generic [ref=f5e13]: Current Needs
          - listitem [ref=f5e14] [cursor=pointer]:
            - generic [ref=f5e15]: Future Needs
          - listitem [ref=f5e16] [cursor=pointer]:
            - generic [ref=f5e17]: Prescriptions
          - listitem [ref=f5e18] [cursor=pointer]:
            - generic [ref=f5e19]: Budget
          - listitem:
            - generic: Recommendation
    - generic [ref=f5e22]:
      - paragraph [ref=f5e23]: "We recommend:"
      - heading [level=1] [ref=f5e24]:
        - text: FEP Blue Standard
        - superscript [ref=f5e25]: ®
    - generic [ref=f5e27]:
      - button "Start over the questions" [ref=f5e31] [cursor=pointer]:
        - img "Start Over Icon" [ref=f5e32]
        - text: Start Over
      - generic [ref=f5e34]:
        - img "A blue circle with a white checkmark inside, symbolizing confirmation or completion." [ref=f5e35]
        - generic [ref=f5e36]:
          - heading "Your Results Are In!" [level=2] [ref=f5e37]
          - paragraph [ref=f5e38]: Based on your answers, we've found your best plan match. Check out your results below.
      - generic [ref=f5e40]:
        - button "View or Edit Your Responses" [ref=f5e41] [cursor=pointer]
        - button "Print your Result PDF" [ref=f5e43] [cursor=pointer]:
          - img "Download or Print Icon" [ref=f5e44]
          - text: Print Your Results
    - generic [ref=f5e45]:
      - generic [ref=f5e47]:
        - heading "FEP Blue Standard Overview" [level=2] [ref=f5e48]
        - paragraph [ref=f5e49]: Coverage for you and one other person
      - generic [ref=f5e51]:
        - generic [ref=f5e55]:
          - paragraph [ref=f5e56]: Your 2026 Premium
          - generic [ref=f5e57]: $410.88
          - paragraph [ref=f5e58]: Bi-Weekly (Self + One)
        - generic [ref=f5e60]:
          - paragraph [ref=f5e61]: Enrollment code
          - generic [ref=f5e62]: "106"
          - paragraph [ref=f5e63]: Enrollment code (Self + One)
        - generic [ref=f5e65]:
          - generic [ref=f5e66]:
            - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare." [ref=f5e67]
            - heading "About FEP Blue Standard" [level=2] [ref=f5e68]
          - paragraph [ref=f5e69]: This plan is best for people who want broader coverage and the flexibility to see both in and out-of-network doctors.
          - list [ref=f5e70]:
            - listitem [ref=f5e71]: In and out-of-network care
            - listitem [ref=f5e72]: Largest approved drug list
          - generic [ref=f5e73]:
            - heading "Download Plan Details" [level=3] [ref=f5e74]
            - link "Download Icon 2026 BCBS FEP Blue Standard Brochure" [ref=f5e76] [cursor=pointer]:
              - /url: https://www.fepblue.org/-/media/PDFs/Brochures/Standard-and-Basic-brochure-2026.pdf
              - img "Download Icon" [ref=f5e77]
              - generic [ref=f5e78]: 2026 BCBS FEP Blue Standard Brochure
    - generic [ref=f5e79]:
      - generic [ref=f5e80]:
        - generic [ref=f5e81]:
          - heading "All About Enrollment" [level=2] [ref=f5e82]
          - separator [ref=f5e83]
        - paragraph [ref=f5e84]: Enrollment is currently closed, but you can still learn more about your plan options and the enrollment process below.
        - generic [ref=f5e85]:
          - paragraph [ref=f5e86]:
            - strong [ref=f5e87]: Enrollment is currently closed unless you have a qualifying life event.
          - paragraph [ref=f5e88]: Open Season typically runs from the second Monday in November to the second Monday in December each year.
        - generic [ref=f5e90]:
          - generic [ref=f5e92]:
            - generic [ref=f5e93]: Have a qualifying life event?
            - paragraph [ref=f5e94]:
              - text: You can enroll now. As a
              - strong [ref=f5e95]: federal employee
              - text: of the
              - strong [ref=f5e96]: Department of Energy
              - text: ", use the following enrollment code for your recommended plan to enroll."
            - generic [ref=f5e98]:
              - paragraph [ref=f5e101]:
                - strong [ref=f5e102]: FEP Blue Standard 106
              - link "Enroll Through Your Agency" [ref=f5e105] [cursor=pointer]:
                - /url: https://www.opm.gov/healthcare-insurance/healthcare/plan-information/doe-automated-systems
          - generic [ref=f5e107]:
            - generic [ref=f5e108]: Frequently Asked Questions
            - generic [ref=f5e109]:
              - paragraph [ref=f5e110]: "Q: What is a Qualifying Life Event (QLE)?"
              - paragraph [ref=f5e111]: "A: A qualifying life event enables you to change your plan outside of Open Season under certain circumstances, such as getting married, having a baby, getting divorced or a change in employment status."
              - paragraph [ref=f5e112]: "Q: What is Open Season?"
              - paragraph [ref=f5e113]: "A: Open Season is the annual enrollment period during which eligible federal employees, retirees, and annuitants can review, change, or enroll in, BCBS coverage. It typically runs from the second Monday in November to the second Monday in December."
              - paragraph [ref=f5e114]: "Q: I'm already a member - do I need to re-enroll every year?"
              - paragraph [ref=f5e115]: "A: No, your coverage will automatically carry over each year unless you decide to make a change."
              - paragraph [ref=f5e116]:
                - text: Learn more on our
                - link "Enrollment FAQs" [ref=f5e117] [cursor=pointer]:
                  - /url: https://www.fepblue.org/faqs/faq-enrollment
                - text: page
      - generic [ref=f5e120]:
        - generic [ref=f5e122]:
          - img "Blue circle with white 'Rx' symbol in the center, commonly associated with prescriptions and pharmacy." [ref=f5e123]
          - generic [ref=f5e124]:
            - heading "Check Medication Coverage and Costs" [level=2] [ref=f5e125]
            - paragraph [ref=f5e126]:
              - text: Use our
              - link "Prescription Drug Cost Tool" [ref=f5e127] [cursor=pointer]:
                - /url: https://www.fepblue.org/pilot/rx-cost-tool/search?defaultUY=true
              - text: to easily estimate what you'll owe at the pharmacy.
        - generic [ref=f5e129]:
          - img "Icon of a doctor wearing a head mirror in a white silhouette on a blue circle background, symbolizing medical services or healthcare." [ref=f5e130]
          - generic [ref=f5e131]:
            - heading "Find Doctors in the Nation's Largest Network" [level=2] [ref=f5e132]
            - paragraph [ref=f5e133]:
              - text: "See if your doctor is in our network: Use our"
              - link "National Doctor and Hospital Finder tool" [ref=f5e134] [cursor=pointer]:
                - /url: https://provider.fepblue.org/
              - text: now.
    - generic [ref=f5e136]:
      - generic [ref=f5e137]:
        - heading "Choosing the Right FEP Plan for You" [level=2] [ref=f5e138]
        - paragraph [ref=f5e139]: We've made choosing a plan easy. Below, you can explore an overview of your recommended plan or see what you'll owe with any plan option.
      - generic [ref=f5e140]:
        - generic [ref=f5e141] [cursor=pointer]: Recommended Plan Overview
        - generic [ref=f5e142] [cursor=pointer]: Out-of-Pocket Cost Options
      - generic [ref=f5e143]:
        - heading "Each Plan Offers More Ways to Get the Coverage You Need" [level=2] [ref=f5e144]
        - paragraph [ref=f5e145]: "All plans include In-Network Care + Preferred Drug Coverage, plus:"
        - generic [ref=f5e146]:
          - generic [ref=f5e148]:
            - heading [level=2] [ref=f5e149]:
              - text: FEP Blue Focus
              - superscript [ref=f5e150]: ®
            - list [ref=f5e151]:
              - listitem [ref=f5e152]: Low Premiums
              - listitem [ref=f5e153]: $10 per Visit for 10 Primary and/or Specialty Care Visits for Each Person on Your Plan
          - generic [ref=f5e155]:
            - heading [level=2] [ref=f5e156]:
              - text: FEP Blue Basic
              - superscript [ref=f5e157]: ®
            - list [ref=f5e158]:
              - listitem [ref=f5e159]: No Deductibles
              - listitem [ref=f5e160]: Pay Mostly Copays
              - listitem [ref=f5e161]: Non-Preferred Drug Coverage
          - generic [ref=f5e162]:
            - generic [ref=f5e163]:
              - img "Best Match" [ref=f5e164]
              - text: Best Match
            - generic [ref=f5e165]:
              - heading [level=2] [ref=f5e166]:
                - text: FEP Blue Standard
                - superscript [ref=f5e167]: ®
              - list [ref=f5e168]:
                - listitem [ref=f5e169]: In-Network and Out-of-Network Care
                - listitem [ref=f5e170]: Non-Preferred Drug Coverage
        - heading "All of Our Plans Include:" [level=2] [ref=f5e171]
        - generic [ref=f5e172]:
          - generic [ref=f5e174]:
            - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare." [ref=f5e175]
            - paragraph [ref=f5e176]: Free Preventative Care From In-Network (Preferred) Providers
          - generic [ref=f5e178]:
            - img "Blue circle with a white globe silhouette showing continents, suggesting a global theme." [ref=f5e179]
            - paragraph [ref=f5e180]: Worldwide Coverage
          - generic [ref=f5e182]:
            - img "Icon of a doctor wearing a head mirror in a white silhouette on a blue circle background, symbolizing medical services or healthcare." [ref=f5e183]
            - paragraph [ref=f5e184]: Referral-Free Care from Specialists
          - generic [ref=f5e186]:
            - img "A blue circle contains a white price tag icon with a dollar sign, suggesting a focus on cost or value." [ref=f5e187]
            - paragraph [ref=f5e188]: Wellness Rewards & Discounts
    - generic [ref=f5e189]:
      - generic [ref=f5e190]:
        - heading "Your Responses" [level=2] [ref=f5e191]
        - separator [ref=f5e192]
      - paragraph [ref=f5e193]: To update your information, click the 'Edit' link next to the section you want to change.
    - generic [ref=f5e196]:
      - generic [ref=f5e200]:
        - link "Edit About You" [ref=f5e201] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "About You" [level=3] [ref=f5e202]
        - list [ref=f5e203]:
          - listitem [ref=f5e204]: FEHB
          - listitem [ref=f5e205]: Employed
          - listitem [ref=f5e206]: Department of Energy
          - listitem [ref=f5e207]: Coverage for you and one other person
      - generic [ref=f5e211]:
        - link "Edit Current Needs" [ref=f5e212] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Current Needs" [level=3] [ref=f5e213]
        - list [ref=f5e214]:
          - listitem [ref=f5e215]: No Medicare
          - listitem [ref=f5e216]: No chronic condition
      - generic [ref=f5e220]:
        - link "Edit Future Needs" [ref=f5e221] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Future Needs" [level=3] [ref=f5e222]
        - list [ref=f5e223]:
          - listitem [ref=f5e224]: See provider less than 10 times
          - listitem [ref=f5e225]: No upcoming surgery
          - listitem [ref=f5e226]: Not planning on giving birth
      - generic [ref=f5e230]:
        - link "Edit Prescriptions" [ref=f5e231] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Prescriptions" [level=3] [ref=f5e232]
        - list [ref=f5e233]:
          - listitem [ref=f5e234]: Generic drugs
          - listitem [ref=f5e235]: Specialty drugs
      - generic [ref=f5e239]:
        - link "Edit Budget" [ref=f5e240] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Budget" [level=3] [ref=f5e241]
        - list [ref=f5e242]:
          - listitem [ref=f5e243]: Predictable costs and no deductible
    - generic [ref=f5e244]:
      - generic [ref=f5e245]:
        - heading "Good News! You're Eligible for Additional Coverage." [level=2] [ref=f5e246]
        - separator [ref=f5e247]
      - generic [ref=f5e248]:
        - generic [ref=f5e250]:
          - img "Icon showing a white tooth centered on a solid dark blue circle, symbolizing dental care or dentistry." [ref=f5e251]
          - heading [level=2] [ref=f5e252]:
            - text: AskBlue℠ BCBS FEP Dental Plan Finder
            - superscript [ref=f5e253]: ®
          - paragraph [ref=f5e254]: Based on your responses, you’re eligible for supplemental dental coverage through the Federal Employees Dental and Vision Insurance Program, or FEDVIP.
          - paragraph [ref=f5e255]: Whether you're looking for routine preventive cleanings and X-rays or more in-depth procedures like crowns or bridges, answer a few questions in our tool to see which of our dental plans best fits your oral care needs.
          - link "Find a Dental Plan" [ref=f5e256] [cursor=pointer]:
            - /url: https://askblue.bcbsfepdental.com/
        - generic [ref=f5e258]:
          - img "A pair of dark blue eyeglasses icon centered on a light blue circular background, conveying clarity, focus, or vision." [ref=f5e259]
          - heading [level=2] [ref=f5e260]:
            - text: AskBlue℠ BCBS FEP Vision Plan Finder
            - superscript [ref=f5e261]: ®
          - paragraph [ref=f5e262]: Your answers show you’re eligible for supplemental vision coverage through the Federal Employees Dental and Vision Insurance Program, also known as FEDVIP.
          - paragraph [ref=f5e263]: When exploring vision coverage, know that BCBS FEP Vision offers vision plans with comprehensive vision care exams, lens treatments and designer frames. Just answer a few questions to find the vision plan that’s right for you.
          - link "Find a Vision Plan" [ref=f5e264] [cursor=pointer]:
            - /url: https://askblue.bcbsfepvision.com/
    - generic [ref=f5e266]:
      - img "A woman in a casual grey top sits at a desk, focused on her smartphone, illuminated by a bright desk lamp. She appears thoughtful and engaged." [ref=f5e268]
      - generic [ref=f5e270]:
        - heading "Have a Question?" [level=2] [ref=f5e271]
        - paragraph [ref=f5e272]:
          - generic [ref=f5e273]:
            - text: From your mobile phone, you can click-to-call the National Information Center at
            - link "1-800-411-BLUE (2583)" [ref=f5e274] [cursor=pointer]:
              - /url: tel:18004112583
            - text: weekdays from 8 a.m. to 8 p.m. Eastern time.
        - link "Contact Us" [ref=f5e275] [cursor=pointer]:
          - /url: https://www.fepblue.org/contact-us
    - button "Back to Top":
      - img "Back to Top Arrow"
  - contentinfo [ref=f5e277]:
    - link [ref=f5e278] [cursor=pointer]:
      - /url: https://www.fepblue.org/
      - img "Blue Cross Blue Shield Federal Employee Program Logo" [ref=f5e279]
    - list [ref=f5e280]:
      - listitem [ref=f5e281]:
        - link [ref=f5e282] [cursor=pointer]:
          - /url: https://www.facebook.com/fepblue
          - img "Facebook icon" [ref=f5e283]
      - listitem [ref=f5e284]:
        - link [ref=f5e285] [cursor=pointer]:
          - /url: https://www.youtube.com/user/fepblue
          - img "Youtube icon" [ref=f5e286]
      - listitem [ref=f5e287]:
        - link [ref=f5e288] [cursor=pointer]:
          - /url: https://www.instagram.com/fepblue/
          - img "Instagram icon" [ref=f5e289]
      - listitem [ref=f5e290]:
        - link [ref=f5e291] [cursor=pointer]:
          - /url: https://www.linkedin.com/company/fepblue/
          - img "Linkedin icon" [ref=f5e292]
    - list [ref=f5e293]:
      - listitem [ref=f5e294]:
        - link "fepblue.org" [ref=f5e295] [cursor=pointer]:
          - /url: https://www.fepblue.org/
      - listitem [ref=f5e296]:
        - link "Benefit Plans" [ref=f5e297] [cursor=pointer]:
          - /url: https://www.fepblue.org/our-plans/benefits-plan-overview
      - listitem [ref=f5e298]:
        - link "Contact Us" [ref=f5e299] [cursor=pointer]:
          - /url: https://www.fepblue.org/contact-us
      - listitem [ref=f5e300]:
        - link "Terms & Privacy" [ref=f5e301] [cursor=pointer]:
          - /url: https://www.fepblue.org/legal/terms-privacy
      - listitem [ref=f5e302]:
        - link "Rights & Responsibilities" [ref=f5e303] [cursor=pointer]:
          - /url: https://www.fepblue.org/legal/rights-responsibilities
      - listitem [ref=f5e304]:
        - link "Policies & Guidelines" [ref=f5e305] [cursor=pointer]:
          - /url: https://www.fepblue.org/legal/policies-guidelines
    - separator [ref=f5e306]
    - generic [ref=f5e308]:
      - paragraph [ref=f5e309]: "This is a summary of the features of the Blue Cross and Blue Shield Service Benefit Plan. Before making a final decision, please read the Plan's Federal Employees Health Benefits Program brochures (FEP Blue Standard® and FEP Blue Basic®: RI 71-005; FEP Blue Focus®: RI 71-017) and the Postal Service Health Benefits Program brochures (FEP Blue Standard® and FEP Blue Basic®: RI 71-020; FEP Blue Focus®: RI 71-025). All benefits are subject to the definitions, limitations and exclusions set forth in the brochures."
      - paragraph [ref=f5e310]: The FEP Medicare Prescription Drug Program (MPDP) is a prescription drug plan with a Medicare contract. Enrollment in MPDP depends on contract renewal.
      - paragraph [ref=f5e311]: The Blue Cross and Blue Shield Service Benefit Plan complies with applicable Federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability, or sex.
      - paragraph [ref=f5e312]: Para obtener asistencia en español, llame al servicio de atención al cliente al número que aparece en su tarjeta de identificación.
      - paragraph [ref=f5e313]: 請撥打您 ID 卡上的客服號碼以尋求中文協助。
      - paragraph [ref=f5e314]:
        - superscript [ref=f5e315]: ©
        - text: 2026 Blue Cross Blue Shield Association. All rights reserved.
```

# Test source

```ts
  1   | import { expect, type Locator, type Page } from "@playwright/test";
  2   | 
  3   | /**
  4   |  * Helpers for the 2027 Figma design checks (tests/<site>/design2027.spec.ts).
  5   |  *
  6   |  * The design is the source of truth: every check lists ALL design strings the
  7   |  * live page is missing in one failure, so a single run gives a complete defect
  8   |  * list instead of stopping at the first mismatch.
  9   |  */
  10  | 
  11  | /** Smooths over typography the design and the DOM render differently. */
  12  | export function normalize(text: string): string {
  13  |     return text
  14  |         .replace(/[‘’ʼ]/g, "'")
  15  |         .replace(/[“”]/g, '"')
  16  |         .replace(/[–—]/g, '-')
  17  |         .replace(/[®℠™]|\bSM\b/g, '')
  18  |         .replace(/ /g, ' ')
  19  |         .replace(/\s+/g, ' ')
  20  |         .trim();
  21  | }
  22  | 
  23  | async function visibleText(scope: Page | Locator): Promise<string> {
  24  |     const root = 'locator' in scope && 'goto' in scope ? (scope as Page).locator('body') : (scope as Locator);
  25  |     return normalize(await root.innerText());
  26  | }
  27  | 
  28  | /** Soft-asserts every string appears in the scope's visible text; reports all misses at once. */
  29  | export async function expectDesignText(scope: Page | Locator, area: string, expected: string[]) {
  30  |     const text = await visibleText(scope);
  31  |     const missing = expected.filter(e => !text.includes(normalize(e)));
> 32  |     expect.soft(missing, `${area}: design text not found on the page`).toEqual([]);
      |                                                                        ^ Error: FEP Blue Standard overview: design text not found on the page
  33  | }
  34  | 
  35  | /** Soft-asserts none of the strings appear (e.g. a section the design leaves out). */
  36  | export async function expectNoDesignText(scope: Page | Locator, area: string, unexpected: string[]) {
  37  |     const text = await visibleText(scope);
  38  |     const present = unexpected.filter(e => text.includes(normalize(e)));
  39  |     expect.soft(present, `${area}: text the design does not include was found`).toEqual([]);
  40  | }
  41  | 
  42  | /**
  43  |  * Checks a comparison table row by row: the row is found by its label and each
  44  |  * expected cell value must appear in that row. Rows that can't be found are reported too.
  45  |  */
  46  | export async function expectDesignTable(page: Page, area: string, rows: Record<string, string[]>) {
  47  |     const problems: string[] = [];
  48  |     for (const [label, cells] of Object.entries(rows)) {
  49  |         const row = page.getByRole('row').filter({ hasText: label }).first();
  50  |         if (!(await row.isVisible())) { problems.push(`row missing: "${label}"`); continue; }
  51  |         const text = normalize(await row.innerText());
  52  |         for (const cell of cells) {
  53  |             // Tables compare data, not punctuation: drop the trailing full stop so "You pay nothing."
  54  |             // matches "You pay nothing" and "over $150." matches a footnoted "over $1501".
  55  |             if (!text.includes(normalize(cell).replace(/\.$/, ''))) problems.push(`"${label}" row missing: "${cell}"`);
  56  |         }
  57  |     }
  58  |     expect.soft(problems, `${area}: table does not match the design`).toEqual([]);
  59  | }
  60  | 
  61  | /** Wipes the saved answers the sites resume from, so a test can start a fresh flow. */
  62  | export async function resetSession(page: Page) {
  63  |     await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  64  |     await page.context().clearCookies();
  65  | }
  66  | 
  67  | /** The design's "Save your results:" Download and Print controls. */
  68  | export function saveResultsControl(page: Page, name: 'Download' | 'Print'): Locator {
  69  |     return page.getByRole('link', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).first();
  70  | }
  71  | 
  72  | /** The design's "Email your results to yourself" modal. */
  73  | export function emailModal(page: Page): Locator {
  74  |     return page.getByRole('dialog').filter({ hasText: 'Email your results to yourself' });
  75  | }
  76  | 
  77  | /**
  78  |  * Clicks the design's Download control and returns the downloaded PDF. If the
  79  |  * email modal opens first, it is filled in and submitted. Fails the test if the
  80  |  * control is missing or nothing is downloaded.
  81  |  */
  82  | export async function downloadResultsPdf(page: Page): Promise<Buffer> {
  83  |     const download = page.waitForEvent('download', { timeout: 20_000 });
  84  |     download.catch(() => {}); // reported below via `await download`; avoids an unhandled rejection if we fail earlier
  85  |     await expect(saveResultsControl(page, 'Download'), 'Design: "Save your results: Download" control').toBeVisible();
  86  |     await saveResultsControl(page, 'Download').click();
  87  | 
  88  |     const modal = emailModal(page);
  89  |     if (await modal.isVisible({ timeout: 2_000 }).catch(() => false)) {
  90  |         await modal.getByLabel(/First Name/).fill('Test');
  91  |         await modal.getByLabel(/Last Name/).fill('Automation');
  92  |         await modal.getByLabel(/Email Address/).fill('askblue.automation@example.com');
  93  |         await modal.getByRole('button', { name: 'Submit' }).click();
  94  |     }
  95  | 
  96  |     const file = await download;
  97  |     expect(file.suggestedFilename(), 'Downloaded results should be a PDF').toMatch(/\.pdf$/i);
  98  |     const fs = await import('fs/promises');
  99  |     const buffer = await fs.readFile(await file.path());
  100 |     expect(buffer.subarray(0, 5).toString(), 'File content should be a PDF').toBe('%PDF-');
  101 |     return buffer;
  102 | }
  103 | 
  104 | /** Plain text and page count of a PDF; text normalized the same way as page text. */
  105 | export async function readPdf(buffer: Buffer): Promise<{ text: string; pages: number }> {
  106 |     // Import the library entry directly: pdf-parse's index runs a debug self-test when loaded as a script.
  107 |     const { default: pdfParse } = await import('pdf-parse/lib/pdf-parse.js' as string);
  108 |     const parsed = await pdfParse(buffer);
  109 |     return { text: normalize(parsed.text), pages: parsed.numpages };
  110 | }
  111 | 
  112 | /** Plain text of a PDF, normalized the same way as page text. */
  113 | export async function pdfText(buffer: Buffer): Promise<string> {
  114 |     return (await readPdf(buffer)).text;
  115 | }
  116 | 
  117 | /**
  118 |  * PDF text layers add or drop spaces at line breaks ("Enrollment Code133"), so PDF
  119 |  * checks compare with all whitespace removed.
  120 |  */
  121 | const squash = (text: string) => normalize(text).replace(/\s+/g, '');
  122 | 
  123 | /** Soft-asserts every string appears in the PDF text. */
  124 | export function expectPdfText(text: string, area: string, expected: string[]) {
  125 |     const pdf = squash(text);
  126 |     const missing = expected.filter(e => !pdf.includes(squash(e)));
  127 |     expect.soft(missing, `${area}: design text not found in the PDF`).toEqual([]);
  128 | }
  129 | 
  130 | /** Soft-asserts none of the strings appear in the PDF text. */
  131 | export function expectNoPdfText(text: string, area: string, unexpected: string[]) {
  132 |     const pdf = squash(text);
```