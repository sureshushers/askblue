# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/dental/design2027.spec.ts >> DSN-34 BENEFEDS enrollment details and FAQs match the design
- Location: tests/dental/design2027.spec.ts:150:5

# Error details

```
Error: Enrollment and FAQs: design text not found on the page

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "You can enroll now. As a federal employee, you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Dental.",
+   "A: The dependent age rule is set by OPM. Dependents of federal employees are covered up to age 22. Dependents of retired uniformed service members are covered up to age 21 (23 if in school). Under certain circumstances, coverage may continue for disabled children 22 or older who are incapable of self-support.",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=f1e2]:
  - main [ref=f1e3]:
    - generic [ref=f1e4]:
      - link "Skip to Main Content" [ref=f1e5] [cursor=pointer]:
        - /url: "#"
      - generic [ref=f1e6]:
        - img "FEDVIP Dental Logo" [ref=f1e7]
        - paragraph [ref=f1e8]: AskBlue BCBS FEP Dental Plan Finder
      - navigation [ref=f1e9]:
        - list [ref=f1e10]:
          - listitem [ref=f1e11] [cursor=pointer]:
            - generic [ref=f1e12]: About You
          - listitem [ref=f1e13] [cursor=pointer]:
            - generic [ref=f1e14]: Future Needs
          - listitem [ref=f1e15] [cursor=pointer]:
            - generic [ref=f1e16]: Dental Costs
          - listitem [ref=f1e17] [cursor=pointer]:
            - generic [ref=f1e18]: Orthodontics
          - listitem:
            - generic: Recommendation
    - generic [ref=f1e21]:
      - paragraph [ref=f1e22]: "We recommend:"
      - heading "Standard Option" [level=1] [ref=f1e23]
    - generic [ref=f1e25]:
      - button "Start over the questions" [ref=f1e29] [cursor=pointer]:
        - img "Start Over Icon" [ref=f1e30]
        - text: Start Over
      - generic [ref=f1e32]:
        - img "A blue circle with a white checkmark inside, symbolizing confirmation or completion." [ref=f1e33]
        - generic [ref=f1e34]:
          - heading "Your Results Are In!" [level=2] [ref=f1e35]
          - paragraph [ref=f1e36]: Based on your answers, we've found your best plan match. Check out your results below.
      - generic [ref=f1e38]:
        - button "View or Edit Your Responses" [ref=f1e39] [cursor=pointer]
        - button "Print your Result PDF" [ref=f1e41] [cursor=pointer]:
          - img "Download or Print Icon" [ref=f1e42]
          - text: Print Your Results
    - generic [ref=f1e43]:
      - generic [ref=f1e45]:
        - heading "Standard Option Overview" [level=2] [ref=f1e46]
        - paragraph [ref=f1e47]: Coverage for you and one other person
      - generic [ref=f1e49]:
        - generic [ref=f1e51]:
          - generic [ref=f1e52]: "Your 2026 Premium:"
          - generic [ref=f1e53]: $22.99
          - generic [ref=f1e54]: Bi-weekly (Self + 1)
        - generic [ref=f1e56]:
          - img "A blue circle contains a white price tag icon with a dollar sign, suggesting a focus on cost or value." [ref=f1e57]
          - generic [ref=f1e58]:
            - heading "Exclusive Health & Wellness Savings for Members" [level=2] [ref=f1e59]
            - paragraph [ref=f1e60]:
              - text: With
              - link "Blue365" [ref=f1e61] [cursor=pointer]:
                - /url: https://www.blue365deals.com/FEP/
              - text: ®, you get discounts on everything from electric toothbrushes and teeth whitening products to gym memberships and more.
        - generic [ref=f1e63]:
          - generic [ref=f1e64]:
            - img "Icon showing a white tooth centered on a solid dark blue circle, symbolizing dental care or dentistry." [ref=f1e65]
            - heading "About Standard Option" [level=2] [ref=f1e66]
          - paragraph [ref=f1e67]: Great for people who mostly need routine checkups, cleanings and occasional fillings – and want to save with a lower monthly premium.
          - list [ref=f1e68]:
            - listitem [ref=f1e69]: Coverage for basic, intermediate and major services with a $1,500 annual maximum per person when you see an in-network dentist
            - listitem [ref=f1e70]: Coverage for orthodontic services with a $2,500 lifetime maximum per person when you see an in-network orthodontist
          - generic [ref=f1e71]:
            - heading "Download Plan Details" [level=3] [ref=f1e72]
            - link "Download Icon 2026 BCBS FEP Dental Brochure" [ref=f1e74] [cursor=pointer]:
              - /url: https://www.fepblue.org/-/media/FEPBlue-Sitecore-10-Media/PDFs/Brochures/Blue-Cross-Blue-Shield-FEP-Dental-2026.pdf
              - img "Download Icon" [ref=f1e75]
              - generic [ref=f1e76]: 2026 BCBS FEP Dental Brochure
    - generic [ref=f1e77]:
      - generic [ref=f1e78]:
        - generic [ref=f1e79]:
          - heading "All About Enrollment" [level=2] [ref=f1e80]
          - separator [ref=f1e81]
        - paragraph [ref=f1e82]: Enrollment is currently closed, but you can still learn more about your plan options and the enrollment process below.
        - generic [ref=f1e83]:
          - paragraph [ref=f1e84]:
            - strong [ref=f1e85]: Enrollment is currently closed unless you have a qualifying life event.
          - paragraph [ref=f1e86]: Open Season typically runs from the second Monday in November to the second Monday in December each year.
        - generic [ref=f1e88]:
          - generic [ref=f1e90]:
            - generic [ref=f1e91]: Have a Qualifying Life Event?
            - paragraph [ref=f1e92]:
              - text: You can enroll now. As
              - strong [ref=f1e93]: an active federal employee
              - text: ", you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Dental."
            - paragraph [ref=f1e94]:
              - generic [ref=f1e95]:
                - text: Visit
                - link "BENEFEDS.gov" [ref=f1e96] [cursor=pointer]:
                  - /url: https://www.benefeds.gov
              - generic [ref=f1e97]:
                - text: Or click-to-call
                - link [ref=f1e98] [cursor=pointer]:
                  - /url: tel:18778883337
                  - strong [ref=f1e99]: 1-877-888-FEDS
                  - text: (3337)
                - text: "(TTY: 711) from your mobile phone"
              - generic [ref=f1e100]: "International: 1-571-730-5942"
            - paragraph [ref=f1e101]: Select Federal Employees Dental and Vision Insurance Program (FEDVIP), your eligibility group and then follow the instructions to enroll.
          - generic [ref=f1e103]:
            - generic [ref=f1e104]: Frequently Asked Questions
            - generic [ref=f1e105]:
              - paragraph [ref=f1e106]: "Q: What is a Qualifying Life Event (QLE)?"
              - paragraph [ref=f1e107]: "A: A qualifying life event enables you to change your plan outside of Open Season under certain circumstances, such as getting married, having a baby, getting divorced or a change in employment status."
              - paragraph [ref=f1e108]: "Q: What is Open Season?"
              - paragraph [ref=f1e109]: "A: Open Season is the annual period during which those eligible for FEDVIP can enroll in, change or cancel their coverage. It typically runs from the second Monday in November through the second Monday in December."
              - paragraph [ref=f1e110]: "Q: What age can I cover my dependents?"
              - paragraph [ref=f1e111]: "A: The dependent age rule is set by OPM. Dependents of federal employees are covered up to age 22 (23 if in school). Dependents of retired uniformed service members are covered up to age 21 (23 if in school). Under certain circumstances, coverage may continue for disabled children 22 or older who are incapable of self-support."
              - paragraph [ref=f1e112]:
                - text: Learn More About the
                - link "Enrollment Process" [ref=f1e113] [cursor=pointer]:
                  - /url: https://www.bcbsfepdental.com/howToEnroll
      - generic [ref=f1e114]:
        - img "White tooth icon centered on a blue circle background, representing dental or oral health." [ref=f1e115]
        - generic [ref=f1e116]:
          - heading "See if Your Dentist is in Our Network" [level=2] [ref=f1e117]
          - paragraph [ref=f1e118]:
            - text: Use our
            - link "Find a Dentist tool" [ref=f1e119] [cursor=pointer]:
              - /url: https://www.bcbsfepdental.com/findADentist
            - text: to search our directory of in-network dentists.
    - generic [ref=f1e121]:
      - generic [ref=f1e122]:
        - heading "Explore Your Plan Options" [level=2] [ref=f1e123]
        - paragraph [ref=f1e124]: Based on your responses, we've highlighted your best plan match. Below, you can explore the out-of-pocket costs for each plan option.
      - generic [ref=f1e125]:
        - table "Dental plan benefit comparison chart" [ref=f1e126]:
          - caption: Dental plan benefit comparison chart
          - rowgroup [ref=f1e127]:
            - row [ref=f1e128]:
              - cell [ref=f1e129]
              - columnheader [ref=f1e130]
              - columnheader [ref=f1e131]:
                - img "Best Match" [ref=f1e132]
                - text: Best Match
          - rowgroup [ref=f1e133]:
            - row [ref=f1e134]:
              - cell [ref=f1e135]
              - columnheader "High Option" [ref=f1e136]
              - columnheader "Standard Option" [ref=f1e138]
          - rowgroup [ref=f1e140]:
            - row [ref=f1e141]:
              - rowheader [ref=f1e142]
              - columnheader [ref=f1e143]:
                - paragraph [ref=f1e144]:
                  - strong [ref=f1e145]: In-Network
              - columnheader [ref=f1e146]:
                - paragraph [ref=f1e147]:
                  - strong [ref=f1e148]: Out-Of-Network
              - columnheader [ref=f1e149]:
                - paragraph [ref=f1e150]:
                  - strong [ref=f1e151]: In-Network
              - columnheader [ref=f1e152]:
                - paragraph [ref=f1e153]:
                  - strong [ref=f1e154]: Out-Of-Network
          - rowgroup [ref=f1e155]:
            - row [ref=f1e156]:
              - rowheader [ref=f1e157]:
                - generic [ref=f1e158]:
                  - strong [ref=f1e159]: Class A (Basic) Services
                  - text: E.g., exams, preventive cleanings, X-rays, sealants
              - cell [ref=f1e160]:
                - generic [ref=f1e161]:
                  - text: You pay
                  - strong [ref=f1e162]: nothing
              - cell [ref=f1e163]:
                - generic [ref=f1e164]:
                  - text: You pay
                  - strong [ref=f1e165]: 10%
              - cell [ref=f1e166]:
                - generic [ref=f1e167]:
                  - text: You pay
                  - strong [ref=f1e168]: nothing
              - cell [ref=f1e169]:
                - generic [ref=f1e170]:
                  - text: You pay
                  - strong [ref=f1e171]: 40%
            - row [ref=f1e172]:
              - rowheader [ref=f1e173]:
                - generic [ref=f1e174]:
                  - strong [ref=f1e175]: Class B (Intermediate) Services
                  - text: E.g., oral surgery, fillings, deep cleanings
              - cell [ref=f1e176]:
                - generic [ref=f1e177]:
                  - text: You pay
                  - strong [ref=f1e178]: 30%
              - cell [ref=f1e179]:
                - generic [ref=f1e180]:
                  - text: You pay
                  - strong [ref=f1e181]: 40%
              - cell [ref=f1e182]:
                - generic [ref=f1e183]:
                  - text: You pay
                  - strong [ref=f1e184]: 45%
              - cell [ref=f1e185]:
                - generic [ref=f1e186]:
                  - text: You pay
                  - strong [ref=f1e187]: 60%
            - row [ref=f1e188]:
              - rowheader [ref=f1e189]:
                - generic [ref=f1e190]:
                  - strong [ref=f1e191]: Class C (Major) Services
                  - text: E.g., crowns, bridges, implants, root canals, dentures
              - cell [ref=f1e192]:
                - generic [ref=f1e193]:
                  - text: You pay
                  - strong [ref=f1e194]: 50%
              - cell [ref=f1e195]:
                - generic [ref=f1e196]:
                  - text: You pay
                  - strong [ref=f1e197]: 60%
              - cell [ref=f1e198]:
                - generic [ref=f1e199]:
                  - text: You pay
                  - strong [ref=f1e200]: 65%
              - cell [ref=f1e201]:
                - generic [ref=f1e202]:
                  - text: You pay
                  - strong [ref=f1e203]: 80%
            - row [ref=f1e204]:
              - rowheader [ref=f1e205]:
                - generic [ref=f1e206]:
                  - strong [ref=f1e207]: Class D (Orthodontic) Services
                  - text: Adults & children
              - cell [ref=f1e208]:
                - generic [ref=f1e209]:
                  - text: We pay
                  - strong [ref=f1e210]: 50%
                  - text: up to
                  - strong [ref=f1e211]: $3,500
                  - text: lifetime maximum per person
              - cell [ref=f1e212]:
                - generic [ref=f1e213]:
                  - text: We pay
                  - strong [ref=f1e214]: 50%
                  - text: up to
                  - strong [ref=f1e215]: $3,500
                  - text: lifetime maximum per person
              - cell [ref=f1e216]:
                - generic [ref=f1e217]:
                  - text: We pay
                  - strong [ref=f1e218]: 50%
                  - text: up to
                  - strong [ref=f1e219]: $2,500
                  - text: lifetime maximum per person
              - cell [ref=f1e220]:
                - generic [ref=f1e221]:
                  - text: We pay
                  - strong [ref=f1e222]: 50%
                  - text: up to
                  - strong [ref=f1e223]: $1,250
                  - text: lifetime maximum per person
            - row [ref=f1e224]:
              - rowheader [ref=f1e225]:
                - generic [ref=f1e226]:
                  - strong [ref=f1e227]: Annual Deductible for Class A, B & C Services
                  - text: Does not apply to Class D (Orthodontics)
              - cell [ref=f1e228]:
                - generic [ref=f1e229]:
                  - text: You pay
                  - strong [ref=f1e230]: no deductible
              - cell [ref=f1e231]:
                - generic [ref=f1e232]:
                  - text: You pay
                  - strong [ref=f1e233]: $50
                  - text: per person
              - cell [ref=f1e234]:
                - generic [ref=f1e235]:
                  - text: You pay
                  - strong [ref=f1e236]: no deductible
              - cell [ref=f1e237]:
                - generic [ref=f1e238]:
                  - text: You pay
                  - strong [ref=f1e239]: $75
                  - text: per person
            - row [ref=f1e240]:
              - rowheader [ref=f1e241]:
                - generic [ref=f1e242]:
                  - strong [ref=f1e243]: Annual Maximum Benefits for Class A, B & C Services
                  - text: Does not apply to Class D (Orthodontics)
              - cell [ref=f1e244]:
                - strong [ref=f1e246]: No benefit limit
              - cell [ref=f1e247]:
                - generic [ref=f1e248]:
                  - text: We pay up to
                  - strong [ref=f1e249]: $3,000
                  - text: per person
              - cell [ref=f1e250]:
                - generic [ref=f1e251]:
                  - text: We pay up to
                  - strong [ref=f1e252]: $1,500
                  - text: per person
              - cell [ref=f1e253]:
                - generic [ref=f1e254]:
                  - text: We pay up to
                  - strong [ref=f1e255]: $750
                  - text: per person
        - link "Learn More About Our Plan Options" [ref=f1e257] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/home
    - generic [ref=f1e258]:
      - generic [ref=f1e259]:
        - heading "Your Responses" [level=2] [ref=f1e260]
        - separator [ref=f1e261]
      - paragraph [ref=f1e262]: To update your information, click the 'Edit' link next to the section you want to change.
    - generic [ref=f1e265]:
      - generic [ref=f1e269]:
        - link "Edit About You" [ref=f1e270] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "About You" [level=3] [ref=f1e271]
        - list [ref=f1e272]:
          - listitem [ref=f1e273]: Federal employee
          - listitem [ref=f1e274]: "ZIP Code: 60611"
          - listitem [ref=f1e275]: Coverage for you and one other person
      - generic [ref=f1e279]:
        - link "Edit Future Needs" [ref=f1e280] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Future Needs" [level=3] [ref=f1e281]
        - list [ref=f1e282]:
          - listitem [ref=f1e283]: None
      - generic [ref=f1e287]:
        - link "Edit Dental Costs" [ref=f1e288] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Dental Costs" [level=3] [ref=f1e289]
        - list [ref=f1e290]:
          - listitem [ref=f1e291]: Maximum annual coverage of $1,500 per person
          - listitem [ref=f1e292]: 1 out of 7 for My family would rather pay a higher premium
          - listitem [ref=f1e293]: 1 out of 7 for My family wants the flexibility of seeing out-of-network providers
      - generic [ref=f1e297]:
        - link "Edit Orthodontics" [ref=f1e298] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Orthodontics" [level=3] [ref=f1e299]
        - list [ref=f1e300]:
          - listitem [ref=f1e301]: Lifetime maximum of $2,500 per person
    - generic [ref=f1e302]:
      - generic [ref=f1e303]:
        - heading "Good News! You're Eligible for Additional Coverage." [level=2] [ref=f1e304]
        - separator [ref=f1e305]
      - generic [ref=f1e306]:
        - generic [ref=f1e308]:
          - img "A pair of dark blue eyeglasses icon centered on a light blue circular background, conveying clarity, focus, or vision." [ref=f1e309]
          - heading [level=2] [ref=f1e310]:
            - text: AskBlue℠ BCBS FEP Vision Plan Finder
            - superscript [ref=f1e311]: ®
          - paragraph [ref=f1e312]: Your answers show you’re eligible for supplemental vision coverage through the Federal Employees Dental and Vision Insurance Program, also known as FEDVIP.
          - paragraph [ref=f1e313]: When exploring vision coverage, know that BCBS FEP Vision offers vision plans with comprehensive vision care exams, lens treatments and designer frames. Just answer a few questions to find the vision plan that’s right for you.
          - link "Find a Vision Plan" [ref=f1e314] [cursor=pointer]:
            - /url: https://askblue.bcbsfepvision.com/
        - generic [ref=f1e316]:
          - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare." [ref=f1e317]
          - heading [level=2] [ref=f1e318]:
            - text: AskBlue℠ FEP Medical Plan Finder
            - superscript [ref=f1e319]: ®
          - paragraph [ref=f1e320]: According to your answers, you’re also eligible for medical coverage from the Blue Cross and Blue Shield Service Benefit Plan, also known as the Federal Employee Program.
          - paragraph [ref=f1e321]: From regular checkups and exams to testing and procedures, everyone’s medical needs are different. After you answer a few questions, we’ll find the right BCBS FEP medical plan for your needs.
          - link "Find a Medical Plan" [ref=f1e322] [cursor=pointer]:
            - /url: https://askblue.fepblue.org/
    - generic [ref=f1e324]:
      - img "A woman in a white polka-dot blouse smiles while talking on the phone, seated in a wicker chair." [ref=f1e326]
      - generic [ref=f1e328]:
        - heading "Have a Question?" [level=2] [ref=f1e329]
        - paragraph [ref=f1e330]:
          - generic [ref=f1e331]:
            - text: From your mobile phone, you can click-to-call us at
            - link "1-855-504-BLUE (2583)" [ref=f1e332] [cursor=pointer]:
              - /url: tel:18555042583
            - text: "(TTY: 711) 8 a.m. to 8 p.m. ET, Mon.-Fri."
        - link "Contact Us" [ref=f1e333] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/contactUs
    - button "Back to Top":
      - img "Back to Top Arrow"
  - contentinfo [ref=f1e335]:
    - link [ref=f1e336] [cursor=pointer]:
      - /url: https://bcbsfepdental.com/
      - img "BlueCross BlueShield FEP Dental Home" [ref=f1e337]
    - img "FEDVIP logo" [ref=f1e338]
    - list [ref=f1e339]:
      - listitem [ref=f1e340]:
        - link "bcbsfepdental.com" [ref=f1e341] [cursor=pointer]:
          - /url: https://bcbsfepdental.com/
      - listitem [ref=f1e342]:
        - link "Plan Options" [ref=f1e343] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/benefits
      - listitem [ref=f1e344]:
        - link "Contact Us" [ref=f1e345] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/contactUs
      - listitem [ref=f1e346]:
        - link "Policies" [ref=f1e347] [cursor=pointer]:
          - /url: https://www.bcbsfepdental.com/privacyPolicies
    - separator [ref=f1e348]
    - generic [ref=f1e349]:
      - generic [ref=f1e350]:
        - paragraph [ref=f1e351]: This is a summary of the many features and benefits of BCBS FEP Dental®. For a complete description, please view the benefit brochure.
        - paragraph [ref=f1e352]: The Blue Cross® and Blue Shield® words and symbols and BCBS FEP Dental® are all trademarks owned by Blue Cross Blue Shield Association.
        - paragraph [ref=f1e353]: The Blue Cross Blue Shield Association is an association of independent, locally operated Blue Cross and Blue Shield companies.
        - paragraph [ref=f1e354]:
          - superscript [ref=f1e355]: ©
          - text: 2026 Blue Cross Blue Shield Association. All rights reserved.
      - list [ref=f1e356]:
        - listitem [ref=f1e357]:
          - link [ref=f1e358] [cursor=pointer]:
            - /url: https://www.facebook.com/fepblue
            - img "Facebook icon" [ref=f1e359]
        - listitem [ref=f1e360]:
          - link [ref=f1e361] [cursor=pointer]:
            - /url: https://www.youtube.com/user/fepblue
            - img "Youtube icon" [ref=f1e362]
        - listitem [ref=f1e363]:
          - link [ref=f1e364] [cursor=pointer]:
            - /url: https://www.instagram.com/fepblue/
            - img "Instagram icon" [ref=f1e365]
        - listitem [ref=f1e366]:
          - link [ref=f1e367] [cursor=pointer]:
            - /url: https://www.linkedin.com/company/fepblue/
            - img "Linkedin icon" [ref=f1e368]
```

# Test source

```ts
  1   | import { expect, test, type Locator, type Page } from "@playwright/test";
  2   | 
  3   | /**
  4   |  * Helpers for the 2027 Figma design checks (tests/<site>/design2027.spec.ts).
  5   |  *
  6   |  * The design is the source of truth: every check lists ALL design strings the
  7   |  * live page is missing in one failure, so a single run gives a complete defect
  8   |  * list instead of stopping at the first mismatch.
  9   |  */
  10  | 
  11  | /**
  12  |  * Expected design text. A plain string is the same in every design source; an object
  13  |  * holds each source's wording where Figma and PageProof differ (or only one has it).
  14  |  */
  15  | export type DesignText = string | { figma?: string; pageproof?: string };
  16  | 
  17  | const sourceNames = { figma: 'Figma', pageproof: 'PageProof' } as const;
  18  | type Source = keyof typeof sourceNames;
  19  | 
  20  | /**
  21  |  * DESIGN_SOURCE=figma|pageproof checks against one source only. By default (both), text
  22  |  * that differs between the sources passes if it matches either; the match is recorded as
  23  |  * a "design-source" annotation.
  24  |  */
  25  | const designSource = (process.env.DESIGN_SOURCE ?? 'both').toLowerCase() as Source | 'both';
  26  | 
  27  | /** The wordings to accept for an item under the current DESIGN_SOURCE ([] = not in that source). */
  28  | function designOptions(item: DesignText): { source?: Source; text: string }[] {
  29  |     if (typeof item === 'string') return [{ text: item }];
  30  |     return (Object.keys(sourceNames) as Source[])
  31  |         .filter(s => item[s] !== undefined && (designSource === 'both' || designSource === s))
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
> 79  |     expect.soft(missing, `${area}: design text not found on the page`).toEqual([]);
      |                                                                        ^ Error: Enrollment and FAQs: design text not found on the page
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
  132 |     await expect(saveResultsControl(page, 'Download'), 'Design: "Save your results: Download" control').toBeVisible();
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
```