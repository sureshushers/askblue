# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/vision/design2027.spec.ts >> DSN-16 Overview card shows 2027 premium, coverage sentence and the Blue365 card
- Location: tests/vision/design2027.spec.ts:106:5

# Error details

```
Error: Standard Option overview: design text not found on the page

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "Coverage for you and one other person.",
+   "Your 2027 Premium",
+ ]
```

```
Error: High Option overview: design text not found on the page

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "Coverage for you and one other person.",
+   "Your 2027 Premium",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=f3e2]:
  - main [ref=f3e3]:
    - generic [ref=f3e4]:
      - link "Skip to Main Content" [ref=f3e5] [cursor=pointer]:
        - /url: "#"
      - generic [ref=f3e6]:
        - img "FEDVIP Vision Logo" [ref=f3e7]
        - paragraph [ref=f3e8]: AskBlue BCBS FEP Vision Plan Finder
      - navigation [ref=f3e9]:
        - list [ref=f3e10]:
          - listitem [ref=f3e11] [cursor=pointer]:
            - generic [ref=f3e12]: About You
          - listitem [ref=f3e13] [cursor=pointer]:
            - generic [ref=f3e14]: Future Needs
          - listitem [ref=f3e15] [cursor=pointer]:
            - generic [ref=f3e16]: Frames & Lenses
          - listitem [ref=f3e17] [cursor=pointer]:
            - generic [ref=f3e18]: Contact Lenses
          - listitem [ref=f3e19] [cursor=pointer]:
            - generic [ref=f3e20]: Vision Costs
          - listitem:
            - generic: Recommendation
    - generic [ref=f3e23]:
      - paragraph [ref=f3e24]: "We recommend:"
      - heading "High Option" [level=1] [ref=f3e25]
    - generic [ref=f3e27]:
      - button "Start over the questions" [ref=f3e31] [cursor=pointer]:
        - img "Start Over Icon" [ref=f3e32]
        - text: Start Over
      - generic [ref=f3e34]:
        - img "A blue circle with a white checkmark inside, symbolizing confirmation or completion." [ref=f3e35]
        - generic [ref=f3e36]:
          - heading "Your Results Are In!" [level=2] [ref=f3e37]
          - paragraph [ref=f3e38]: Based on your answers, we've found your best plan match. Check out your results below.
      - generic [ref=f3e40]:
        - button "View or Edit Your Responses" [ref=f3e41] [cursor=pointer]
        - button "Print your Result PDF" [ref=f3e43] [cursor=pointer]:
          - img "Download or Print Icon" [ref=f3e44]
          - text: Print Your Results
    - generic [ref=f3e45]:
      - generic [ref=f3e47]:
        - heading "High Option Overview" [level=2] [ref=f3e48]
        - paragraph [ref=f3e49]: Coverage for you and one other person
      - generic [ref=f3e51]:
        - generic [ref=f3e53]:
          - generic [ref=f3e54]: "Your 2026 Premium:"
          - generic [ref=f3e55]: $11.31
          - generic [ref=f3e56]: Bi-weekly (Self + One)
        - generic [ref=f3e58]:
          - img "A blue circle contains a white price tag icon with a dollar sign, suggesting a focus on cost or value." [ref=f3e59]
          - generic [ref=f3e60]:
            - heading "Exclusive Health & Wellness Savings for Members" [level=2] [ref=f3e61]
            - paragraph [ref=f3e62]:
              - text: With
              - link "Blue365" [ref=f3e63] [cursor=pointer]:
                - /url: https://www.blue365deals.com/FEP/
              - text: ®, you get discounts on everything from eyewear and LASIK to gym memberships and fitness trackers.
        - generic [ref=f3e65]:
          - generic [ref=f3e66]:
            - img "Blue circle with a white silhouette of eyeglasses in the center, symbolizing vision or eyewear." [ref=f3e67]
            - heading "About High Option" [level=2] [ref=f3e68]
          - paragraph [ref=f3e69]: Best for people who want a plan that covers the highest value benefits, including a larger frame or contact lens allowance and no-cost lens treatments, for a higher premium.
          - list [ref=f3e70]:
            - listitem [ref=f3e71]: A $200 frame allowance that covers over 80% of national retailers' frames in full
            - listitem [ref=f3e72]: $0 cost transition lenses and $50 off all progressive lenses compared to the Standard Option lens pricing
            - listitem [ref=f3e73]: Pay nothing for evaluation, fitting and follow-up for non-specialty contact lenses
          - generic [ref=f3e74]:
            - heading "Download Plan Details" [level=3] [ref=f3e75]
            - link "Download Icon 2026 BCBS FEP Vision Brochure" [ref=f3e77] [cursor=pointer]:
              - /url: https://www.fepblue.org/-/media/FEPBlue-Sitecore-10-Media/PDFs/Brochures/Blue-Cross-Blue-Shield-FEP-Vision-2026.pdf
              - img "Download Icon" [ref=f3e78]
              - generic [ref=f3e79]: 2026 BCBS FEP Vision Brochure
    - generic [ref=f3e80]:
      - generic [ref=f3e81]:
        - generic [ref=f3e82]:
          - heading "All About Enrollment" [level=2] [ref=f3e83]
          - separator [ref=f3e84]
        - paragraph [ref=f3e85]: Enrollment is currently closed, but you can still learn more about your plan options and the enrollment process below.
        - generic [ref=f3e86]:
          - paragraph [ref=f3e87]:
            - strong [ref=f3e88]: Enrollment is currently closed unless you have a qualifying life event.
          - paragraph [ref=f3e89]: Open Season typically runs from the second Monday in November to the second Monday in December each year.
        - generic [ref=f3e91]:
          - generic [ref=f3e93]:
            - generic [ref=f3e94]: Have a Qualifying Life Event?
            - paragraph [ref=f3e95]:
              - text: You can enroll now. As
              - strong [ref=f3e96]: an active federal employee
              - text: ", you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Vision."
            - paragraph [ref=f3e97]:
              - generic [ref=f3e98]:
                - text: Visit
                - link "BENEFEDS.gov" [ref=f3e99] [cursor=pointer]:
                  - /url: https://www.benefeds.gov
              - generic [ref=f3e100]:
                - text: Or click-to-call
                - link [ref=f3e101] [cursor=pointer]:
                  - /url: tel:18778883337
                  - strong [ref=f3e102]: 1-877-888-FEDS
                  - text: (3337)
                - text: "(TTY: 711) from your mobile phone"
              - generic [ref=f3e103]: "International: 1-571-730-5942"
            - paragraph [ref=f3e104]: Select Federal Employees Dental and Vision Insurance Program (FEDVIP), your eligibility group and then follow the instructions to enroll.
          - generic [ref=f3e106]:
            - generic [ref=f3e107]: Frequently Asked Questions
            - generic [ref=f3e108]:
              - paragraph [ref=f3e109]: "Q: What is a Qualifying Life Event (QLE)?"
              - paragraph [ref=f3e110]: "A: A qualifying life event enables you to change your plan outside of Open Season under certain circumstances, such as getting married, having a baby, getting divorced or a change in employment status."
              - paragraph [ref=f3e111]: "Q: What is Open Season?"
              - paragraph [ref=f3e112]: "A: Open Season is the annual period during which those eligible for FEDVIP can enroll in, change or cancel their coverage. It typically runs from the second Monday in November through the second Monday in December."
              - paragraph [ref=f3e113]: "Q: What age can I cover my dependents?"
              - paragraph [ref=f3e114]: "A: The dependent age rule is set by OPM. Dependents of federal employees are covered up to age 22 (23 if in school). Dependents of retired uniformed service members are covered up to age 21 (23 if in school). Under certain circumstances, coverage may continue for disabled children 22 or older who are incapable of self-support."
              - paragraph [ref=f3e115]:
                - text: Learn More About the
                - link "Enrollment Process" [ref=f3e116] [cursor=pointer]:
                  - /url: https://bcbsfepvision.com/enroll-now/
      - generic [ref=f3e117]:
        - img "Icon of a doctor wearing a head mirror in a white silhouette on a blue circle background, symbolizing medical services or healthcare." [ref=f3e118]
        - generic [ref=f3e119]:
          - heading "See if Your Provider is in Our Network" [level=2] [ref=f3e120]
          - paragraph [ref=f3e121]:
            - text: Use our
            - link "Find a Provider tool" [ref=f3e122] [cursor=pointer]:
              - /url: https://bcbsfepvision.com/providers/
            - text: to search our directory of in-network eye care providers.
    - generic [ref=f3e124]:
      - generic [ref=f3e125]:
        - heading "Explore Your Plan Options" [level=2] [ref=f3e126]
        - paragraph [ref=f3e127]: Based on your responses, we've highlighted your best plan match. Below, you can explore the out-of-pocket costs for each plan option.
      - generic [ref=f3e128]:
        - table "Vision plan benefit comparison chart" [ref=f3e129]:
          - caption: Vision plan benefit comparison chart
          - rowgroup [ref=f3e130]:
            - row [ref=f3e131]:
              - cell [ref=f3e132]
              - columnheader [ref=f3e133]:
                - img "Best Match" [ref=f3e134]
                - text: Best Match
              - columnheader [ref=f3e135]
          - rowgroup [ref=f3e136]:
            - row [ref=f3e137]:
              - cell [ref=f3e138]
              - columnheader "High Option" [ref=f3e139]
              - columnheader "Standard Option" [ref=f3e141]
          - rowgroup [ref=f3e143]:
            - row [ref=f3e144]:
              - rowheader [ref=f3e145]:
                - generic [ref=f3e146]:
                  - strong [ref=f3e147]: Vision Care Exam
                  - text: (Including dilation)
              - cell [ref=f3e148]:
                - generic [ref=f3e149]:
                  - text: You pay
                  - strong [ref=f3e150]: nothing
                  - text: for one exam per year
              - cell [ref=f3e151]:
                - generic [ref=f3e152]:
                  - text: You pay
                  - strong [ref=f3e153]: nothing
                  - text: for one exam per year
            - row [ref=f3e154]:
              - rowheader [ref=f3e155]:
                - strong [ref=f3e157]: Retinal Imaging
              - cell [ref=f3e158]:
                - generic [ref=f3e159]:
                  - text: You pay a
                  - strong [ref=f3e160]: $29 copay
              - cell [ref=f3e161]:
                - generic [ref=f3e162]:
                  - text: You pay a
                  - strong [ref=f3e163]: $29 copay
            - row [ref=f3e164]:
              - rowheader [ref=f3e165]:
                - strong [ref=f3e167]: Eyeglass Lenses
              - cell [ref=f3e168]:
                - generic [ref=f3e169]:
                  - text: You pay
                  - strong [ref=f3e170]: nothing
                  - text: for one pair per year
              - cell [ref=f3e171]:
                - generic [ref=f3e172]:
                  - text: You pay a
                  - strong [ref=f3e173]: $10 copay
                  - text: for one pair per year
            - row [ref=f3e174]:
              - rowheader [ref=f3e175]:
                - strong [ref=f3e177]: BCBS Exclusive Collection Frames
              - cell [ref=f3e178]:
                - generic [ref=f3e179]:
                  - text: You pay
                  - strong [ref=f3e180]: nothing
                  - text: for one pair per year
              - cell [ref=f3e181]:
                - generic [ref=f3e182]:
                  - text: You pay
                  - strong [ref=f3e183]: nothing
                  - text: for one pair per year
            - row [ref=f3e184]:
              - rowheader [ref=f3e185]:
                - generic [ref=f3e186]:
                  - strong [ref=f3e187]: Frame Allowance
                  - text: (In lieu of Exclusive Collection Frames)
              - cell [ref=f3e188]:
                - generic [ref=f3e189]:
                  - text: You receive a
                  - strong [ref=f3e190]: $200
                  - text: frame allowance toward any other provider-supplied frames, plus
                  - strong [ref=f3e191]: 20% off
                  - generic [ref=f3e192]:
                    - text: charges over $200.
                    - superscript [ref=f3e193]: "1"
                  - text: You receive a
                  - strong [ref=f3e194]: $250
                  - text: frame allowance at MyEyeDr.
              - cell [ref=f3e195]:
                - generic [ref=f3e196]:
                  - text: You receive a
                  - strong [ref=f3e197]: $140
                  - text: frame allowance toward any other provider-supplied frames, plus
                  - strong [ref=f3e198]: 20% off
                  - generic [ref=f3e199]:
                    - text: charges over $140.
                    - superscript [ref=f3e200]: "1"
                  - text: You receive a
                  - strong [ref=f3e201]: $190
                  - text: frame allowance at MyEyeDr.
            - row [ref=f3e202]:
              - rowheader [ref=f3e203]:
                - generic [ref=f3e204]:
                  - strong [ref=f3e205]: Contact Lenses
                  - text: (In lieu of eyeglasses)
              - cell [ref=f3e206]:
                - generic [ref=f3e207]:
                  - text: You receive
                  - strong [ref=f3e208]: $150
                  - text: per calendar year toward contact lenses, plus
                  - strong [ref=f3e209]: 15% off
                  - generic [ref=f3e210]:
                    - text: charges over $150
                    - superscript [ref=f3e211]: "1"
              - cell [ref=f3e212]:
                - generic [ref=f3e213]:
                  - text: You receive
                  - strong [ref=f3e214]: $140
                  - text: per calendar year toward contact lenses, plus
                  - strong [ref=f3e215]: 15% off
                  - generic [ref=f3e216]:
                    - text: charges over $140
                    - superscript [ref=f3e217]: "1"
            - row [ref=f3e218]:
              - rowheader [ref=f3e219]:
                - strong [ref=f3e221]: Contact Lens Evaluation
              - cell [ref=f3e222]:
                - generic [ref=f3e223]:
                  - text: You pay
                  - strong [ref=f3e224]: nothing
                  - text: for evaluation, fitting and follow-up for non-specialty lenses, plus
                  - strong [ref=f3e225]: 15% off
                  - text: charges over
                  - strong [ref=f3e226]: $60
                  - text: for specialty contacts
              - cell [ref=f3e227]:
                - generic [ref=f3e228]:
                  - text: You pay a
                  - strong [ref=f3e229]: $55 copay
                  - text: for evaluation, fitting and follow-up for non-specialty lenses
            - row [ref=f3e230]:
              - rowheader [ref=f3e231]:
                - strong [ref=f3e233]: Children 13 and Under
              - cell [ref=f3e234]:
                - generic [ref=f3e235]:
                  - text: You pay
                  - strong [ref=f3e236]: nothing
                  - text: for two vision care exams per year.If your child’s prescription changes, you pay
                  - strong [ref=f3e237]: nothing
                  - generic [ref=f3e238]:
                    - text: for one extra pair of lenses and Collection Frames, or use your frame allowance toward any other frames.
                    - superscript [ref=f3e239]: "2"
              - cell [ref=f3e240]:
                - generic [ref=f3e241]:
                  - text: You pay
                  - strong [ref=f3e242]: nothing
                  - text: for two vision care exams per year.If your child’s prescription changes, you pay a
                  - strong [ref=f3e243]: $10 copay
                  - text: for one extra pair of lenses. Pay
                  - strong [ref=f3e244]: nothing
                  - generic [ref=f3e245]:
                    - text: for Collection Frames or use your frame allowance toward any other frames.
                    - superscript [ref=f3e246]: "2"
            - row [ref=f3e247]:
              - rowheader [ref=f3e248]:
                - generic [ref=f3e249]:
                  - strong [ref=f3e250]: Adults With Specific Conditions
                  - text: Diabetes, hypertension, kidney disease, dementia, pregnancy, head and neck cancer patients with radiation therapy (HNCRT)
              - cell [ref=f3e251]:
                - generic [ref=f3e252]:
                  - text: You pay
                  - strong [ref=f3e253]: nothing
                  - text: for two vision care exams per year.If your prescription changes, you pay
                  - strong [ref=f3e254]: nothing
                  - generic [ref=f3e255]:
                    - text: for one extra pair of lenses.
                    - superscript [ref=f3e256]: "2"
              - cell [ref=f3e257]:
                - generic [ref=f3e258]:
                  - text: You pay
                  - strong [ref=f3e259]: nothing
                  - text: for two vision care exams per year.If your prescription changes, you pay a
                  - strong [ref=f3e260]: $10 copay
                  - generic [ref=f3e261]:
                    - text: for one extra pair of lenses.
                    - superscript [ref=f3e262]: "2"
        - generic [ref=f3e264]:
          - generic [ref=f3e265]:
            - superscript [ref=f3e266]: "1"
            - text: Available at independent providers. Retail locations and online providers are not required to provide this discount.
          - generic [ref=f3e267]:
            - superscript [ref=f3e268]: "2"
            - text: Prescription changes must be at least a 0.5 diopter, 5.0 millimeter seg height or a lens type change. Pre-authorization may be required.
        - link "Learn More About BCBS FEP Vision Plan Options" [ref=f3e270] [cursor=pointer]:
          - /url: https://bcbsfepvision.com
    - generic [ref=f3e271]:
      - generic [ref=f3e272]:
        - heading "Your Responses" [level=2] [ref=f3e273]
        - separator [ref=f3e274]
      - paragraph [ref=f3e275]: To update your information, click the 'Edit' link next to the section you want to change.
    - generic [ref=f3e278]:
      - generic [ref=f3e282]:
        - link "Edit About You" [ref=f3e283] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "About You" [level=3] [ref=f3e284]
        - list [ref=f3e285]:
          - listitem [ref=f3e286]: Federal employee
          - listitem [ref=f3e287]: Coverage for you and one other person
      - generic [ref=f3e291]:
        - link "Edit Future Needs" [ref=f3e292] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Future Needs" [level=3] [ref=f3e293]
        - list [ref=f3e294]:
          - listitem [ref=f3e295]: Specialty contact lenses
      - generic [ref=f3e299]:
        - link "Edit Frames & Lenses" [ref=f3e300] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Frames & Lenses" [level=3] [ref=f3e301]
        - list [ref=f3e302]:
          - listitem [ref=f3e303]: Lower premium, lower allowance
          - listitem [ref=f3e304]: Higher copays, lower premium
      - generic [ref=f3e308]:
        - link "Edit Contact Lenses" [ref=f3e309] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Contact Lenses" [level=3] [ref=f3e310]
        - list [ref=f3e311]:
          - listitem [ref=f3e312]: Lower allowance, lower premium
          - listitem [ref=f3e313]: No coverage for fitting and follow-up exam
      - generic [ref=f3e317]:
        - link "Edit Vision Costs" [ref=f3e318] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Vision Costs" [level=3] [ref=f3e319]
        - list [ref=f3e320]:
          - listitem [ref=f3e321]: 1 out of 7 for my family would rather pay a higher premium
    - generic [ref=f3e322]:
      - generic [ref=f3e323]:
        - heading "Good News! You're Eligible for Additional Coverage." [level=2] [ref=f3e324]
        - separator [ref=f3e325]
      - generic [ref=f3e326]:
        - generic [ref=f3e328]:
          - img "Icon showing a white tooth centered on a solid dark blue circle, symbolizing dental care or dentistry." [ref=f3e329]
          - heading [level=2] [ref=f3e330]:
            - text: AskBlue℠ BCBS FEP Dental Plan Finder
            - superscript [ref=f3e331]: ®
          - paragraph [ref=f3e332]: Based on your responses, you’re eligible for supplemental dental coverage through the Federal Employees Dental and Vision Insurance Program, or FEDVIP.
          - paragraph [ref=f3e333]: Whether you're looking for routine preventive cleanings and X-rays or more in-depth procedures like crowns or bridges, answer a few questions in our tool to see which of our dental plans best fits your oral care needs.
          - link "Find a Dental Plan" [ref=f3e334] [cursor=pointer]:
            - /url: https://askblue.bcbsfepdental.com/
        - generic [ref=f3e336]:
          - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare." [ref=f3e337]
          - heading [level=2] [ref=f3e338]:
            - text: AskBlue℠ FEP Medical Plan Finder
            - superscript [ref=f3e339]: ®
          - paragraph [ref=f3e340]: According to your answers, you’re also eligible for medical coverage from the Blue Cross and Blue Shield Service Benefit Plan, also known as the Federal Employee Program.
          - paragraph [ref=f3e341]: From regular checkups and exams to testing and procedures, everyone’s medical needs are different. After you answer a few questions, we’ll find the right BCBS FEP medical plan for your needs.
          - link "Find a Medical Plan" [ref=f3e342] [cursor=pointer]:
            - /url: https://askblue.fepblue.org/
    - generic [ref=f3e344]:
      - img "Smiling person in glasses and blue jacket sits on a park bench, talking on the phone." [ref=f3e346]
      - generic [ref=f3e348]:
        - heading "Have a Question?" [level=2] [ref=f3e349]
        - paragraph [ref=f3e350]:
          - generic [ref=f3e351]:
            - text: From your mobile phone, you can click-to-call us at
            - link "1-888-550-BLUE (2583)" [ref=f3e352] [cursor=pointer]:
              - /url: tel:18885502583
            - text: "(TTY: 1-800-523-2847) 8 a.m. to 9 p.m. ET, Mon.-Fri.; 10 a.m. to 2 p.m. ET, Sat.; Closed Sun."
        - link "Contact Us" [ref=f3e353] [cursor=pointer]:
          - /url: https://fepbluevision.com/contact
    - button "Back to Top":
      - img "Back to Top Arrow"
  - contentinfo [ref=f3e355]:
    - link [ref=f3e356] [cursor=pointer]:
      - /url: https://bcbsfepvision.com/
      - img "BlueCross BlueShield FEP Vision Home" [ref=f3e357]
    - img "FEDVIP logo" [ref=f3e358]
    - list [ref=f3e359]:
      - listitem [ref=f3e360]:
        - link "bcbsfepvision.com" [ref=f3e361] [cursor=pointer]:
          - /url: https://bcbsfepvision.com/
      - listitem [ref=f3e362]:
        - link "Plan Options" [ref=f3e363] [cursor=pointer]:
          - /url: https://fepbluevision.com/benefit-info
      - listitem [ref=f3e364]:
        - link "Contact Us" [ref=f3e365] [cursor=pointer]:
          - /url: https://fepbluevision.com/contact
      - listitem [ref=f3e366]:
        - link "Legal" [ref=f3e367] [cursor=pointer]:
          - /url: https://fepbluevision.com/legal/
    - separator [ref=f3e368]
    - generic [ref=f3e369]:
      - generic [ref=f3e370]:
        - paragraph [ref=f3e371]: This is a summary of the many features and benefits of BCBS FEP Vision®. For a complete description, please view the benefit brochure.
        - paragraph [ref=f3e372]: The Blue Cross® and Blue Shield® words and symbols and BCBS FEP Vision® are all trademarks owned by Blue Cross Blue Shield Association.
        - paragraph [ref=f3e373]: The Blue Cross Blue Shield Association is an association of independent, locally operated Blue Cross and Blue Shield companies.
        - paragraph [ref=f3e374]:
          - superscript [ref=f3e375]: ©
          - text: 2026 Blue Cross Blue Shield Association. All rights reserved.
      - list [ref=f3e376]:
        - listitem [ref=f3e377]:
          - link [ref=f3e378] [cursor=pointer]:
            - /url: https://www.facebook.com/fepblue
            - img "Facebook icon" [ref=f3e379]
        - listitem [ref=f3e380]:
          - link [ref=f3e381] [cursor=pointer]:
            - /url: https://www.youtube.com/user/fepblue
            - img "Youtube icon" [ref=f3e382]
        - listitem [ref=f3e383]:
          - link [ref=f3e384] [cursor=pointer]:
            - /url: https://www.instagram.com/fepblue/
            - img "Instagram icon" [ref=f3e385]
        - listitem [ref=f3e386]:
          - link [ref=f3e387] [cursor=pointer]:
            - /url: https://www.linkedin.com/company/fepblue/
            - img "Linkedin icon" [ref=f3e388]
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
      |                                                                        ^ Error: High Option overview: design text not found on the page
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