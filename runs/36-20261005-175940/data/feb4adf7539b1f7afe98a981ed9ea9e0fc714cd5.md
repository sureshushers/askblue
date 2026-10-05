# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/dental/rates.spec.ts >> Premium rates match the published rates - International
- Location: tests/dental/rates.spec.ts:33:9

# Error details

```
Error: Premium year

expect(received).toBe(expected) // Object.is equality

Expected: 2027
Received: 2026
```

```
Error: Premium year

expect(received).toBe(expected) // Object.is equality

Expected: 2027
Received: 2026
```

```
Error: Premium year

expect(received).toBe(expected) // Object.is equality

Expected: 2027
Received: 2026
```

```
Error: Premium year

expect(received).toBe(expected) // Object.is equality

Expected: 2027
Received: 2026
```

```
Error: Premium year

expect(received).toBe(expected) // Object.is equality

Expected: 2027
Received: 2026
```

```
Error: Premium year

expect(received).toBe(expected) // Object.is equality

Expected: 2027
Received: 2026
```

# Page snapshot

```yaml
- generic [active] [ref=f5e2]:
  - main [ref=f5e3]:
    - generic [ref=f5e4]:
      - link "Skip to Main Content" [ref=f5e5] [cursor=pointer]:
        - /url: "#"
      - generic [ref=f5e6]:
        - img "FEDVIP Dental Logo" [ref=f5e7]
        - paragraph [ref=f5e8]: AskBlue BCBS FEP Dental Plan Finder
      - navigation [ref=f5e9]:
        - list [ref=f5e10]:
          - listitem [ref=f5e11] [cursor=pointer]:
            - generic [ref=f5e12]: About You
          - listitem [ref=f5e13] [cursor=pointer]:
            - generic [ref=f5e14]: Future Needs
          - listitem [ref=f5e15] [cursor=pointer]:
            - generic [ref=f5e16]: Dental Costs
          - listitem [ref=f5e17] [cursor=pointer]:
            - generic [ref=f5e18]: Orthodontics
          - listitem:
            - generic: Recommendation
    - generic [ref=f5e21]:
      - paragraph [ref=f5e22]: "We recommend:"
      - heading "Standard Option" [level=1] [ref=f5e23]
    - generic [ref=f5e25]:
      - button "Start over the questions" [ref=f5e29] [cursor=pointer]:
        - img "Start Over Icon" [ref=f5e30]
        - text: Start Over
      - generic [ref=f5e32]:
        - img "A blue circle with a white checkmark inside, symbolizing confirmation or completion." [ref=f5e33]
        - generic [ref=f5e34]:
          - heading "Your Results Are In!" [level=2] [ref=f5e35]
          - paragraph [ref=f5e36]: Based on your answers, we've found your best plan match. Check out your results below.
      - generic [ref=f5e38]:
        - button "View or Edit Your Responses" [ref=f5e39] [cursor=pointer]
        - button "Print your Result PDF" [ref=f5e41] [cursor=pointer]:
          - img "Download or Print Icon" [ref=f5e42]
          - text: Print Your Results
    - generic [ref=f5e43]:
      - generic [ref=f5e45]:
        - heading "Standard Option Overview" [level=2] [ref=f5e46]
        - paragraph [ref=f5e47]: Coverage for you and your family
      - generic [ref=f5e49]:
        - generic [ref=f5e51]:
          - generic [ref=f5e52]: "Your 2026 Premium:"
          - generic [ref=f5e53]: $31.49
          - generic [ref=f5e54]: Bi-weekly (Family)
        - generic [ref=f5e56]:
          - img "A blue circle contains a white price tag icon with a dollar sign, suggesting a focus on cost or value." [ref=f5e57]
          - generic [ref=f5e58]:
            - heading "Exclusive Health & Wellness Savings for Members" [level=2] [ref=f5e59]
            - paragraph [ref=f5e60]:
              - text: With
              - link "Blue365" [ref=f5e61] [cursor=pointer]:
                - /url: https://www.blue365deals.com/FEP/
              - text: ®, you get discounts on everything from electric toothbrushes and teeth whitening products to gym memberships and more.
        - generic [ref=f5e63]:
          - generic [ref=f5e64]:
            - img "Icon showing a white tooth centered on a solid dark blue circle, symbolizing dental care or dentistry." [ref=f5e65]
            - heading "About Standard Option" [level=2] [ref=f5e66]
          - paragraph [ref=f5e67]: Great for people who mostly need routine checkups, cleanings and occasional fillings – and want to save with a lower monthly premium.
          - list [ref=f5e68]:
            - listitem [ref=f5e69]: Coverage for basic, intermediate and major services with a $1,500 annual maximum per person when you see an in-network dentist
            - listitem [ref=f5e70]: Coverage for orthodontic services with a $2,500 lifetime maximum per person when you see an in-network orthodontist
          - generic [ref=f5e71]:
            - heading "Download Plan Details" [level=3] [ref=f5e72]
            - link "Download Icon 2026 BCBS FEP Dental Brochure" [ref=f5e74] [cursor=pointer]:
              - /url: https://www.fepblue.org/-/media/FEPBlue-Sitecore-10-Media/PDFs/Brochures/Blue-Cross-Blue-Shield-FEP-Dental-2026.pdf
              - img "Download Icon" [ref=f5e75]
              - generic [ref=f5e76]: 2026 BCBS FEP Dental Brochure
    - generic [ref=f5e77]:
      - generic [ref=f5e78]:
        - generic [ref=f5e79]:
          - heading "All About Enrollment" [level=2] [ref=f5e80]
          - separator [ref=f5e81]
        - paragraph [ref=f5e82]: Enrollment is currently closed, but you can still learn more about your plan options and the enrollment process below.
        - generic [ref=f5e83]:
          - paragraph [ref=f5e84]:
            - strong [ref=f5e85]: Enrollment is currently closed unless you have a qualifying life event.
          - paragraph [ref=f5e86]: Open Season typically runs from the second Monday in November to the second Monday in December each year.
        - generic [ref=f5e88]:
          - generic [ref=f5e90]:
            - generic [ref=f5e91]: Have a Qualifying Life Event?
            - paragraph [ref=f5e92]:
              - text: You can enroll now. As
              - strong [ref=f5e93]: an active federal employee
              - text: ", you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Dental."
            - paragraph [ref=f5e94]:
              - generic [ref=f5e95]:
                - text: Visit
                - link "BENEFEDS.gov" [ref=f5e96] [cursor=pointer]:
                  - /url: https://www.benefeds.gov
              - generic [ref=f5e97]:
                - text: Or click-to-call
                - link [ref=f5e98] [cursor=pointer]:
                  - /url: tel:18778883337
                  - strong [ref=f5e99]: 1-877-888-FEDS
                  - text: (3337)
                - text: "(TTY: 711) from your mobile phone"
              - generic [ref=f5e100]: "International: 1-571-730-5942"
            - paragraph [ref=f5e101]: Select Federal Employees Dental and Vision Insurance Program (FEDVIP), your eligibility group and then follow the instructions to enroll.
          - generic [ref=f5e103]:
            - generic [ref=f5e104]: Frequently Asked Questions
            - generic [ref=f5e105]:
              - paragraph [ref=f5e106]: "Q: What is a Qualifying Life Event (QLE)?"
              - paragraph [ref=f5e107]: "A: A qualifying life event enables you to change your plan outside of Open Season under certain circumstances, such as getting married, having a baby, getting divorced or a change in employment status."
              - paragraph [ref=f5e108]: "Q: What is Open Season?"
              - paragraph [ref=f5e109]: "A: Open Season is the annual period during which those eligible for FEDVIP can enroll in, change or cancel their coverage. It typically runs from the second Monday in November through the second Monday in December."
              - paragraph [ref=f5e110]: "Q: What age can I cover my dependents?"
              - paragraph [ref=f5e111]: "A: The dependent age rule is set by OPM. Dependents of federal employees are covered up to age 22 (23 if in school). Dependents of retired uniformed service members are covered up to age 21 (23 if in school). Under certain circumstances, coverage may continue for disabled children 22 or older who are incapable of self-support."
              - paragraph [ref=f5e112]:
                - text: Learn More About the
                - link "Enrollment Process" [ref=f5e113] [cursor=pointer]:
                  - /url: https://www.bcbsfepdental.com/howToEnroll
      - generic [ref=f5e114]:
        - img "White tooth icon centered on a blue circle background, representing dental or oral health." [ref=f5e115]
        - generic [ref=f5e116]:
          - heading "See if Your Dentist is in Our Network" [level=2] [ref=f5e117]
          - paragraph [ref=f5e118]:
            - text: Use our
            - link "Find a Dentist tool" [ref=f5e119] [cursor=pointer]:
              - /url: https://www.bcbsfepdental.com/findADentist
            - text: to search our directory of in-network dentists.
    - generic [ref=f5e121]:
      - generic [ref=f5e122]:
        - heading "Explore Your Plan Options" [level=2] [ref=f5e123]
        - paragraph [ref=f5e124]: Based on your responses, we've highlighted your best plan match. Below, you can explore the out-of-pocket costs for each plan option.
      - generic [ref=f5e125]:
        - table "Dental plan benefit comparison chart" [ref=f5e126]:
          - caption: Dental plan benefit comparison chart
          - rowgroup [ref=f5e127]:
            - row [ref=f5e128]:
              - cell [ref=f5e129]
              - columnheader [ref=f5e130]
              - columnheader [ref=f5e131]:
                - img "Best Match" [ref=f5e132]
                - text: Best Match
          - rowgroup [ref=f5e133]:
            - row [ref=f5e134]:
              - cell [ref=f5e135]
              - columnheader "High Option" [ref=f5e136]
              - columnheader "Standard Option" [ref=f5e138]
          - rowgroup [ref=f5e140]:
            - row [ref=f5e141]:
              - rowheader [ref=f5e142]
              - columnheader [ref=f5e143]:
                - paragraph [ref=f5e144]:
                  - strong [ref=f5e145]: In-Network
              - columnheader [ref=f5e146]:
                - paragraph [ref=f5e147]:
                  - strong [ref=f5e148]: Out-Of-Network
              - columnheader [ref=f5e149]:
                - paragraph [ref=f5e150]:
                  - strong [ref=f5e151]: In-Network
              - columnheader [ref=f5e152]:
                - paragraph [ref=f5e153]:
                  - strong [ref=f5e154]: Out-Of-Network
          - rowgroup [ref=f5e155]:
            - row [ref=f5e156]:
              - rowheader [ref=f5e157]:
                - generic [ref=f5e158]:
                  - strong [ref=f5e159]: Class A (Basic) Services
                  - text: E.g., exams, preventive cleanings, X-rays, sealants
              - cell [ref=f5e160]:
                - generic [ref=f5e161]:
                  - text: You pay
                  - strong [ref=f5e162]: nothing
              - cell [ref=f5e163]:
                - generic [ref=f5e164]:
                  - text: You pay
                  - strong [ref=f5e165]: 10%
              - cell [ref=f5e166]:
                - generic [ref=f5e167]:
                  - text: You pay
                  - strong [ref=f5e168]: nothing
              - cell [ref=f5e169]:
                - generic [ref=f5e170]:
                  - text: You pay
                  - strong [ref=f5e171]: 40%
            - row [ref=f5e172]:
              - rowheader [ref=f5e173]:
                - generic [ref=f5e174]:
                  - strong [ref=f5e175]: Class B (Intermediate) Services
                  - text: E.g., oral surgery, fillings, deep cleanings
              - cell [ref=f5e176]:
                - generic [ref=f5e177]:
                  - text: You pay
                  - strong [ref=f5e178]: 30%
              - cell [ref=f5e179]:
                - generic [ref=f5e180]:
                  - text: You pay
                  - strong [ref=f5e181]: 40%
              - cell [ref=f5e182]:
                - generic [ref=f5e183]:
                  - text: You pay
                  - strong [ref=f5e184]: 45%
              - cell [ref=f5e185]:
                - generic [ref=f5e186]:
                  - text: You pay
                  - strong [ref=f5e187]: 60%
            - row [ref=f5e188]:
              - rowheader [ref=f5e189]:
                - generic [ref=f5e190]:
                  - strong [ref=f5e191]: Class C (Major) Services
                  - text: E.g., crowns, bridges, implants, root canals, dentures
              - cell [ref=f5e192]:
                - generic [ref=f5e193]:
                  - text: You pay
                  - strong [ref=f5e194]: 50%
              - cell [ref=f5e195]:
                - generic [ref=f5e196]:
                  - text: You pay
                  - strong [ref=f5e197]: 60%
              - cell [ref=f5e198]:
                - generic [ref=f5e199]:
                  - text: You pay
                  - strong [ref=f5e200]: 65%
              - cell [ref=f5e201]:
                - generic [ref=f5e202]:
                  - text: You pay
                  - strong [ref=f5e203]: 80%
            - row [ref=f5e204]:
              - rowheader [ref=f5e205]:
                - generic [ref=f5e206]:
                  - strong [ref=f5e207]: Class D (Orthodontic) Services
                  - text: Adults & children
              - cell [ref=f5e208]:
                - generic [ref=f5e209]:
                  - text: We pay
                  - strong [ref=f5e210]: 50%
                  - text: up to
                  - strong [ref=f5e211]: $3,500
                  - text: lifetime maximum per person
              - cell [ref=f5e212]:
                - generic [ref=f5e213]:
                  - text: We pay
                  - strong [ref=f5e214]: 50%
                  - text: up to
                  - strong [ref=f5e215]: $3,500
                  - text: lifetime maximum per person
              - cell [ref=f5e216]:
                - generic [ref=f5e217]:
                  - text: We pay
                  - strong [ref=f5e218]: 50%
                  - text: up to
                  - strong [ref=f5e219]: $2,500
                  - text: lifetime maximum per person
              - cell [ref=f5e220]:
                - generic [ref=f5e221]:
                  - text: We pay
                  - strong [ref=f5e222]: 50%
                  - text: up to
                  - strong [ref=f5e223]: $1,250
                  - text: lifetime maximum per person
            - row [ref=f5e224]:
              - rowheader [ref=f5e225]:
                - generic [ref=f5e226]:
                  - strong [ref=f5e227]: Annual Deductible for Class A, B & C Services
                  - text: Does not apply to Class D (Orthodontics)
              - cell [ref=f5e228]:
                - generic [ref=f5e229]:
                  - text: You pay
                  - strong [ref=f5e230]: no deductible
              - cell [ref=f5e231]:
                - generic [ref=f5e232]:
                  - text: You pay
                  - strong [ref=f5e233]: $50
                  - text: per person
              - cell [ref=f5e234]:
                - generic [ref=f5e235]:
                  - text: You pay
                  - strong [ref=f5e236]: no deductible
              - cell [ref=f5e237]:
                - generic [ref=f5e238]:
                  - text: You pay
                  - strong [ref=f5e239]: $75
                  - text: per person
            - row [ref=f5e240]:
              - rowheader [ref=f5e241]:
                - generic [ref=f5e242]:
                  - strong [ref=f5e243]: Annual Maximum Benefits for Class A, B & C Services
                  - text: Does not apply to Class D (Orthodontics)
              - cell [ref=f5e244]:
                - strong [ref=f5e246]: No benefit limit
              - cell [ref=f5e247]:
                - generic [ref=f5e248]:
                  - text: We pay up to
                  - strong [ref=f5e249]: $3,000
                  - text: per person
              - cell [ref=f5e250]:
                - generic [ref=f5e251]:
                  - text: We pay up to
                  - strong [ref=f5e252]: $1,500
                  - text: per person
              - cell [ref=f5e253]:
                - generic [ref=f5e254]:
                  - text: We pay up to
                  - strong [ref=f5e255]: $750
                  - text: per person
        - link "Learn More About Our Plan Options" [ref=f5e257] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/home
    - generic [ref=f5e258]:
      - generic [ref=f5e259]:
        - heading "Your Responses" [level=2] [ref=f5e260]
        - separator [ref=f5e261]
      - paragraph [ref=f5e262]: To update your information, click the 'Edit' link next to the section you want to change.
    - generic [ref=f5e265]:
      - generic [ref=f5e269]:
        - link "Edit About You" [ref=f5e270] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "About You" [level=3] [ref=f5e271]
        - list [ref=f5e272]:
          - listitem [ref=f5e273]: Federal employee
          - listitem [ref=f5e274]: "ZIP Code: International"
          - listitem [ref=f5e275]: Coverage for you and your family
      - generic [ref=f5e279]:
        - link "Edit Future Needs" [ref=f5e280] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Future Needs" [level=3] [ref=f5e281]
        - list [ref=f5e282]:
          - listitem [ref=f5e283]: None
      - generic [ref=f5e287]:
        - link "Edit Dental Costs" [ref=f5e288] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Dental Costs" [level=3] [ref=f5e289]
        - list [ref=f5e290]:
          - listitem [ref=f5e291]: Maximum annual coverage of $1,500 per person
          - listitem [ref=f5e292]: 1 out of 7 for My family would rather pay a higher premium
          - listitem [ref=f5e293]: 1 out of 7 for My family wants the flexibility of seeing out-of-network providers
      - generic [ref=f5e297]:
        - link "Edit Orthodontics" [ref=f5e298] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Orthodontics" [level=3] [ref=f5e299]
        - list [ref=f5e300]:
          - listitem [ref=f5e301]: Lifetime maximum of $2,500 per person
    - generic [ref=f5e302]:
      - generic [ref=f5e303]:
        - heading "Good News! You're Eligible for Additional Coverage." [level=2] [ref=f5e304]
        - separator [ref=f5e305]
      - generic [ref=f5e306]:
        - generic [ref=f5e308]:
          - img "A pair of dark blue eyeglasses icon centered on a light blue circular background, conveying clarity, focus, or vision." [ref=f5e309]
          - heading [level=2] [ref=f5e310]:
            - text: AskBlue℠ BCBS FEP Vision Plan Finder
            - superscript [ref=f5e311]: ®
          - paragraph [ref=f5e312]: Your answers show you’re eligible for supplemental vision coverage through the Federal Employees Dental and Vision Insurance Program, also known as FEDVIP.
          - paragraph [ref=f5e313]: When exploring vision coverage, know that BCBS FEP Vision offers vision plans with comprehensive vision care exams, lens treatments and designer frames. Just answer a few questions to find the vision plan that’s right for you.
          - link "Find a Vision Plan" [ref=f5e314] [cursor=pointer]:
            - /url: https://askblue.bcbsfepvision.com/
        - generic [ref=f5e316]:
          - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare." [ref=f5e317]
          - heading [level=2] [ref=f5e318]:
            - text: AskBlue℠ FEP Medical Plan Finder
            - superscript [ref=f5e319]: ®
          - paragraph [ref=f5e320]: According to your answers, you’re also eligible for medical coverage from the Blue Cross and Blue Shield Service Benefit Plan, also known as the Federal Employee Program.
          - paragraph [ref=f5e321]: From regular checkups and exams to testing and procedures, everyone’s medical needs are different. After you answer a few questions, we’ll find the right BCBS FEP medical plan for your needs.
          - link "Find a Medical Plan" [ref=f5e322] [cursor=pointer]:
            - /url: https://askblue.fepblue.org/
    - generic [ref=f5e324]:
      - img "A woman in a white polka-dot blouse smiles while talking on the phone, seated in a wicker chair." [ref=f5e326]
      - generic [ref=f5e328]:
        - heading "Have a Question?" [level=2] [ref=f5e329]
        - paragraph [ref=f5e330]:
          - generic [ref=f5e331]:
            - text: From your mobile phone, you can click-to-call us at
            - link "1-855-504-BLUE (2583)" [ref=f5e332] [cursor=pointer]:
              - /url: tel:18555042583
            - text: "(TTY: 711) 8 a.m. to 8 p.m. ET, Mon.-Fri."
        - link "Contact Us" [ref=f5e333] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/contactUs
    - button "Back to Top":
      - img "Back to Top Arrow"
  - contentinfo [ref=f5e335]:
    - link [ref=f5e336] [cursor=pointer]:
      - /url: https://bcbsfepdental.com/
      - img "BlueCross BlueShield FEP Dental Home" [ref=f5e337]
    - img "FEDVIP logo" [ref=f5e338]
    - list [ref=f5e339]:
      - listitem [ref=f5e340]:
        - link "bcbsfepdental.com" [ref=f5e341] [cursor=pointer]:
          - /url: https://bcbsfepdental.com/
      - listitem [ref=f5e342]:
        - link "Plan Options" [ref=f5e343] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/benefits
      - listitem [ref=f5e344]:
        - link "Contact Us" [ref=f5e345] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/contactUs
      - listitem [ref=f5e346]:
        - link "Policies" [ref=f5e347] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/privacyPolicies
    - separator [ref=f5e348]
    - generic [ref=f5e349]:
      - generic [ref=f5e350]:
        - paragraph [ref=f5e351]: This is a summary of the many features and benefits of BCBS FEP Dental®. For a complete description, please view the benefit brochure.
        - paragraph [ref=f5e352]: The Blue Cross® and Blue Shield® words and symbols and BCBS FEP Dental® are all trademarks owned by Blue Cross Blue Shield Association.
        - paragraph [ref=f5e353]: The Blue Cross Blue Shield Association is an association of independent, locally operated Blue Cross and Blue Shield companies.
        - paragraph [ref=f5e354]:
          - superscript [ref=f5e355]: ©
          - text: 2026 Blue Cross Blue Shield Association. All rights reserved.
      - list [ref=f5e356]:
        - listitem [ref=f5e357]:
          - link [ref=f5e358] [cursor=pointer]:
            - /url: https://www.facebook.com/fepblue
            - img "Facebook icon" [ref=f5e359]
        - listitem [ref=f5e360]:
          - link [ref=f5e361] [cursor=pointer]:
            - /url: https://www.youtube.com/user/fepblue
            - img "Youtube icon" [ref=f5e362]
        - listitem [ref=f5e363]:
          - link [ref=f5e364] [cursor=pointer]:
            - /url: https://www.instagram.com/fepblue/
            - img "Instagram icon" [ref=f5e365]
        - listitem [ref=f5e366]:
          - link [ref=f5e367] [cursor=pointer]:
            - /url: https://www.linkedin.com/company/fepblue/
            - img "Linkedin icon" [ref=f5e368]
```

# Test source

```ts
  1  | import { test, expect } from "../../fixtures/dental.fixture"
  2  | import content from "../../test-data/dental.content.json"
  3  | import rates from "../../test-data/dental.rates.json"
  4  | import { WelcomePage } from "../../pageobjects/dental/welcome.page"
  5  | 
  6  | /**
  7  |  * Premium shown on the Summary page, checked against test-data/dental.rates.json
  8  |  * (2027 Dental Rates Handout) for every rating area x plan x coverage.
  9  |  *
  10 |  * Dental premiums depend on the member's rating area, which the site works out
  11 |  * from the About You ZIP Code. One test per area (sample ZIP from the handout's
  12 |  * chart) plus International ("I do not live in the U.S."), which the chart puts
  13 |  * in area 1.
  14 |  *
  15 |  * Only the recommended plan's bi-weekly premium is shown, so each combo runs its
  16 |  * own flow, steered to the plan under test:
  17 |  *   High Option     - prefers the unlimited-coverage dental plan
  18 |  *   Standard Option - no High Option triggers
  19 |  * Dental shows no enrollment code.
  20 |  */
  21 | 
  22 | type Plan = 'highOption' | 'standardOption';
  23 | type Coverage = 'selfOnly' | 'selfAndOne' | 'family';
  24 | 
  25 | const coverageLabel: Record<Coverage, string> = { selfOnly: 'Self', selfAndOne: 'Self + 1', family: 'Family' };
  26 | 
  27 | const locations = [
  28 |     ...Object.entries(rates.areas).map(([area, { zip }]) => ({ name: `Area ${area} (ZIP ${zip})`, zip: zip as string | null, area })),
  29 |     { name: 'International', zip: null, area: rates.international.area },
  30 | ];
  31 | 
  32 | for (const location of locations) {
  33 |     test(`Premium rates match the published rates - ${location.name}`, { tag: ['@Rates', '@Dental'] }, async ({
  34 |         page, aboutYouPageMember, futureNeedsPage, dentalCostsPage, orthodonticsPage, resultsPage,
  35 |     }) => {
  36 |         test.setTimeout(3 * 60_000);
  37 |         const welcomePage = new WelcomePage(page);
  38 |         const areaRates = rates.areas[location.area as keyof typeof rates.areas];
  39 | 
  40 |         for (const plan of ['highOption', 'standardOption'] as Plan[]) {
  41 |             for (const coverage of ['selfOnly', 'selfAndOne', 'family'] as Coverage[]) {
  42 |                 await test.step(`${content.recommendation[plan]} ${coverageLabel[coverage]}`, async () => {
  43 |                     // aboutYouPageMember already started the first flow; every later combo starts over.
  44 |                     // The site saves answers in browser storage and resumes them, so wipe it first.
  45 |                     if (!(await aboutYouPageMember.rdoFederalEmployee.isVisible())) {
  46 |                         await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  47 |                         await page.context().clearCookies();
  48 |                         await welcomePage.__init__();
  49 |                         await welcomePage.navigateToNextPage(true);
  50 |                     }
  51 | 
  52 |                     await aboutYouPageMember.answerAsFederalEmployee(location.zip, coverage);
  53 |                     await aboutYouPageMember.clickNext();
  54 | 
  55 |                     await futureNeedsPage.selectNoneOfTheAbove();
  56 |                     await futureNeedsPage.clickNext();
  57 | 
  58 |                     if (plan === 'highOption') await dentalCostsPage.rdoHigherPremiumUnlimited.click();
  59 |                     else await dentalCostsPage.rdoLowerPremiumAnnualMax.click();
  60 |                     await dentalCostsPage.selectHigherPremiumForUnexpectedNeeds(1);
  61 |                     await dentalCostsPage.selectFlexibilityToSeeOutOfNetworkDentist(1);
  62 |                     await dentalCostsPage.clickNext();
  63 | 
  64 |                     await orthodonticsPage.rdoLowerLifetimeMax.click();
  65 |                     await orthodonticsPage.clickNext();
  66 | 
  67 |                     await expect(resultsPage.txtRecommendedPlanHeading, 'Flow should land on the plan under test.').toContainText(content.recommendation[plan]);
  68 |                     const shown = await resultsPage.getPremiumOverview();
> 69 |                     expect.soft(shown.year, 'Premium year').toBe(rates.year);
     |                                                             ^ Error: Premium year
  70 |                     expect.soft(shown.coverage, 'Coverage label').toBe(coverageLabel[coverage]);
  71 |                     expect.soft(shown.biweekly, 'Bi-weekly premium').toBe(areaRates[plan][coverage]);
  72 |                 });
  73 |             }
  74 |         }
  75 |     });
  76 | }
  77 | 
```