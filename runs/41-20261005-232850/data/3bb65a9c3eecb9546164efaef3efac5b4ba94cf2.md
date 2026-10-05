# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/vision/design2027.spec.ts >> DSN-47 On mobile, plan options show as High / Standard tabs with Best Match on the recommended plan
- Location: tests/vision/design2027.spec.ts:192:5

# Error details

```
Error: Accessibility: plan switcher items should be tabs or buttons, not plain text

expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Page snapshot

```yaml
- generic [active] [ref=f1e2]:
  - main [ref=f1e3]:
    - generic [ref=f1e4]:
      - link "Skip to Main Content" [ref=f1e5] [cursor=pointer]:
        - /url: "#"
      - generic [ref=f1e6]:
        - img "FEDVIP Vision Logo" [ref=f1e7]
        - paragraph [ref=f1e8]: AskBlue BCBS FEP Vision Plan Finder
      - navigation "Main menu" [ref=f1e9]:
        - button "Open the menu" [ref=f1e11] [cursor=pointer]
        - list [ref=f1e15]:
          - listitem [ref=f1e16]: About You
          - listitem [ref=f1e17]: Future Needs
          - listitem [ref=f1e18]: Frames & Lenses
          - listitem [ref=f1e19]: Contact Lenses
          - listitem [ref=f1e20]: Vision Costs
          - listitem [ref=f1e21]: Recommendation
    - generic [ref=f1e24]:
      - paragraph [ref=f1e25]: "We recommend:"
      - heading "Standard Option" [level=1] [ref=f1e26]
    - generic [ref=f1e28]:
      - button "Start over the questions" [ref=f1e32] [cursor=pointer]:
        - img "Start Over Icon" [ref=f1e33]
        - text: Start Over
      - generic [ref=f1e35]:
        - img "A blue circle with a white checkmark inside, symbolizing confirmation or completion." [ref=f1e36]
        - generic [ref=f1e37]:
          - heading "Your Results Are In!" [level=2] [ref=f1e38]
          - paragraph [ref=f1e39]: Based on your answers, we've found your best plan match. Check out your results below.
      - generic [ref=f1e41]:
        - button "View or Edit Your Responses" [ref=f1e42] [cursor=pointer]
        - button "Print your Result PDF" [ref=f1e44] [cursor=pointer]:
          - img "Download or Print Icon" [ref=f1e45]
          - text: Print Your Results
    - generic [ref=f1e46]:
      - generic [ref=f1e48]:
        - heading "Standard Option Overview" [level=2] [ref=f1e49]
        - paragraph [ref=f1e50]: Coverage for you and one other person
      - generic [ref=f1e52]:
        - generic [ref=f1e54]:
          - generic [ref=f1e55]: "Your 2026 Premium:"
          - generic [ref=f1e56]: $7.12
          - generic [ref=f1e57]: Bi-weekly (Self + One)
        - generic [ref=f1e59]:
          - img "A blue circle contains a white price tag icon with a dollar sign, suggesting a focus on cost or value." [ref=f1e60]
          - generic [ref=f1e61]:
            - heading "Exclusive Health & Wellness Savings for Members" [level=2] [ref=f1e62]
            - paragraph [ref=f1e63]:
              - text: With
              - link "Blue365" [ref=f1e64] [cursor=pointer]:
                - /url: https://www.blue365deals.com/FEP/
              - text: ®, you get discounts on everything from eyewear and LASIK to gym memberships and fitness trackers.
        - generic [ref=f1e66]:
          - generic [ref=f1e67]:
            - img "Blue circle with a white silhouette of eyeglasses in the center, symbolizing vision or eyewear." [ref=f1e68]
            - heading "About Standard Option" [level=2] [ref=f1e69]
          - paragraph [ref=f1e70]: Best for people who want a plan that covers basic vision services with access to over 200,000 eye care providers nationwide, fully-covered, comprehensive vision care exams and a lower premium.
          - list [ref=f1e71]:
            - listitem [ref=f1e72]:
              - text: You get a $140 frame allowance toward any pair of frames not in the Exclusive Collection, plus 20% off charges over $140
              - superscript [ref=f1e73]: "1"
            - listitem [ref=f1e74]:
              - text: Or, in lieu of frames, you can get $140 per calendar year toward contact lenses, plus 15% off charges over $140
              - superscript [ref=f1e75]: "1"
            - listitem [ref=f1e76]: Contact lens evaluations are covered with a $55 copay for fitting and follow-up for non-specialty lenses
          - generic [ref=f1e77]:
            - heading "Download Plan Details" [level=3] [ref=f1e78]
            - link "Download Icon 2026 BCBS FEP Vision Brochure" [ref=f1e80] [cursor=pointer]:
              - /url: https://www.fepblue.org/-/media/FEPBlue-Sitecore-10-Media/PDFs/Brochures/Blue-Cross-Blue-Shield-FEP-Vision-2026.pdf
              - img "Download Icon" [ref=f1e81]
              - generic [ref=f1e82]: 2026 BCBS FEP Vision Brochure
    - generic [ref=f1e83]:
      - superscript [ref=f1e84]: "1"
      - text: Available at independent providers. Retail locations and online providers are not required to provide this discount.
    - generic [ref=f1e85]:
      - generic [ref=f1e86]:
        - generic [ref=f1e87]:
          - heading "All About Enrollment" [level=2] [ref=f1e88]
          - separator [ref=f1e89]
        - paragraph [ref=f1e90]: Enrollment is currently closed, but you can still learn more about your plan options and the enrollment process below.
        - generic [ref=f1e91]:
          - paragraph [ref=f1e92]:
            - strong [ref=f1e93]: Enrollment is currently closed unless you have a qualifying life event.
          - paragraph [ref=f1e94]: Open Season typically runs from the second Monday in November to the second Monday in December each year.
        - generic [ref=f1e96]:
          - generic [ref=f1e98]:
            - generic [ref=f1e99]: Have a Qualifying Life Event?
            - paragraph [ref=f1e100]:
              - text: You can enroll now. As
              - strong [ref=f1e101]: an active federal employee
              - text: ", you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Vision."
            - paragraph [ref=f1e102]:
              - generic [ref=f1e103]:
                - text: Visit
                - link "BENEFEDS.gov" [ref=f1e104] [cursor=pointer]:
                  - /url: https://www.benefeds.gov
              - generic [ref=f1e105]:
                - text: Or click-to-call
                - link [ref=f1e106] [cursor=pointer]:
                  - /url: tel:18778883337
                  - strong [ref=f1e107]: 1-877-888-FEDS
                  - text: (3337)
                - text: "(TTY: 711) from your mobile phone"
              - generic [ref=f1e108]: "International: 1-571-730-5942"
            - paragraph [ref=f1e109]: Select Federal Employees Dental and Vision Insurance Program (FEDVIP), your eligibility group and then follow the instructions to enroll.
          - generic [ref=f1e111]:
            - generic [ref=f1e112]: Frequently Asked Questions
            - generic [ref=f1e113]:
              - paragraph [ref=f1e114]: "Q: What is a Qualifying Life Event (QLE)?"
              - paragraph [ref=f1e115]: "A: A qualifying life event enables you to change your plan outside of Open Season under certain circumstances, such as getting married, having a baby, getting divorced or a change in employment status."
              - paragraph [ref=f1e116]: "Q: What is Open Season?"
              - paragraph [ref=f1e117]: "A: Open Season is the annual period during which those eligible for FEDVIP can enroll in, change or cancel their coverage. It typically runs from the second Monday in November through the second Monday in December."
              - paragraph [ref=f1e118]: "Q: What age can I cover my dependents?"
              - paragraph [ref=f1e119]: "A: The dependent age rule is set by OPM. Dependents of federal employees are covered up to age 22 (23 if in school). Dependents of retired uniformed service members are covered up to age 21 (23 if in school). Under certain circumstances, coverage may continue for disabled children 22 or older who are incapable of self-support."
              - paragraph [ref=f1e120]:
                - text: Learn More About the
                - link "Enrollment Process" [ref=f1e121] [cursor=pointer]:
                  - /url: https://bcbsfepvision.com/enroll-now/
      - generic [ref=f1e122]:
        - img "Icon of a doctor wearing a head mirror in a white silhouette on a blue circle background, symbolizing medical services or healthcare." [ref=f1e123]
        - generic [ref=f1e124]:
          - heading "See if Your Provider is in Our Network" [level=2] [ref=f1e125]
          - paragraph [ref=f1e126]:
            - text: Use our
            - link "Find a Provider tool" [ref=f1e127] [cursor=pointer]:
              - /url: https://bcbsfepvision.com/providers/
            - text: to search our directory of in-network eye care providers.
    - generic [ref=f1e129]:
      - generic [ref=f1e130]:
        - heading "Explore Your Plan Options" [level=2] [ref=f1e131]
        - paragraph [ref=f1e132]: Based on your responses, we've highlighted your best plan match. Below, you can explore the out-of-pocket costs for each plan option.
      - generic [ref=f1e133]:
        - navigation [ref=f1e134]:
          - list [ref=f1e135]:
            - listitem [ref=f1e136] [cursor=pointer]:
              - strong [ref=f1e138]: High Option
            - listitem [ref=f1e139] [cursor=pointer]:
              - strong [ref=f1e141]: Standard Option
        - table "Vision plan benefit comparison chart" [ref=f1e142]:
          - caption: Vision plan benefit comparison chart
          - rowgroup [ref=f1e143]:
            - row [ref=f1e144]:
              - cell [ref=f1e145]
              - columnheader [ref=f1e146]
          - rowgroup [ref=f1e147]:
            - row [ref=f1e148]:
              - cell [ref=f1e149]
              - columnheader "High Option" [ref=f1e150]
          - rowgroup [ref=f1e152]:
            - row [ref=f1e153]:
              - rowheader [ref=f1e154]:
                - generic [ref=f1e155]:
                  - strong [ref=f1e156]: Vision Care Exam
                  - text: (Including dilation)
              - cell [ref=f1e157]:
                - generic [ref=f1e158]:
                  - text: You pay
                  - strong [ref=f1e159]: nothing
                  - text: for one exam per year
            - row [ref=f1e160]:
              - rowheader [ref=f1e161]:
                - strong [ref=f1e163]: Retinal Imaging
              - cell [ref=f1e164]:
                - generic [ref=f1e165]:
                  - text: You pay a
                  - strong [ref=f1e166]: $29 copay
            - row [ref=f1e167]:
              - rowheader [ref=f1e168]:
                - strong [ref=f1e170]: Eyeglass Lenses
              - cell [ref=f1e171]:
                - generic [ref=f1e172]:
                  - text: You pay
                  - strong [ref=f1e173]: nothing
                  - text: for one pair per year
            - row [ref=f1e174]:
              - rowheader [ref=f1e175]:
                - strong [ref=f1e177]: BCBS Exclusive Collection Frames
              - cell [ref=f1e178]:
                - generic [ref=f1e179]:
                  - text: You pay
                  - strong [ref=f1e180]: nothing
                  - text: for one pair per year
            - row [ref=f1e181]:
              - rowheader [ref=f1e182]:
                - generic [ref=f1e183]:
                  - strong [ref=f1e184]: Frame Allowance
                  - text: (In lieu of Exclusive Collection Frames)
              - cell [ref=f1e185]:
                - generic [ref=f1e186]:
                  - text: You receive a
                  - strong [ref=f1e187]: $200
                  - text: frame allowance toward any other provider-supplied frames, plus
                  - strong [ref=f1e188]: 20% off
                  - generic [ref=f1e189]:
                    - text: charges over $200.
                    - superscript [ref=f1e190]: "1"
                  - text: You receive a
                  - strong [ref=f1e191]: $250
                  - text: frame allowance at MyEyeDr.
            - row [ref=f1e192]:
              - rowheader [ref=f1e193]:
                - generic [ref=f1e194]:
                  - strong [ref=f1e195]: Contact Lenses
                  - text: (In lieu of eyeglasses)
              - cell [ref=f1e196]:
                - generic [ref=f1e197]:
                  - text: You receive
                  - strong [ref=f1e198]: $150
                  - text: per calendar year toward contact lenses, plus
                  - strong [ref=f1e199]: 15% off
                  - generic [ref=f1e200]:
                    - text: charges over $150
                    - superscript [ref=f1e201]: "1"
            - row [ref=f1e202]:
              - rowheader [ref=f1e203]:
                - strong [ref=f1e205]: Contact Lens Evaluation
              - cell [ref=f1e206]:
                - generic [ref=f1e207]:
                  - text: You pay
                  - strong [ref=f1e208]: nothing
                  - text: for evaluation, fitting and follow-up for non-specialty lenses, plus
                  - strong [ref=f1e209]: 15% off
                  - text: charges over
                  - strong [ref=f1e210]: $60
                  - text: for specialty contacts
            - row [ref=f1e211]:
              - rowheader [ref=f1e212]:
                - strong [ref=f1e214]: Children 13 and Under
              - cell [ref=f1e215]:
                - generic [ref=f1e216]:
                  - text: You pay
                  - strong [ref=f1e217]: nothing
                  - text: for two vision care exams per year.If your child’s prescription changes, you pay
                  - strong [ref=f1e218]: nothing
                  - generic [ref=f1e219]:
                    - text: for one extra pair of lenses and Collection Frames, or use your frame allowance toward any other frames.
                    - superscript [ref=f1e220]: "2"
            - row [ref=f1e221]:
              - rowheader [ref=f1e222]:
                - generic [ref=f1e223]:
                  - strong [ref=f1e224]: Adults With Specific Conditions
                  - text: Diabetes, hypertension, kidney disease, dementia, pregnancy, head and neck cancer patients with radiation therapy (HNCRT)
              - cell [ref=f1e225]:
                - generic [ref=f1e226]:
                  - text: You pay
                  - strong [ref=f1e227]: nothing
                  - text: for two vision care exams per year.If your prescription changes, you pay
                  - strong [ref=f1e228]: nothing
                  - generic [ref=f1e229]:
                    - text: for one extra pair of lenses.
                    - superscript [ref=f1e230]: "2"
        - generic [ref=f1e232]:
          - generic [ref=f1e233]:
            - superscript [ref=f1e234]: "1"
            - text: Available at independent providers. Retail locations and online providers are not required to provide this discount.
          - generic [ref=f1e235]:
            - superscript [ref=f1e236]: "2"
            - text: Prescription changes must be at least a 0.5 diopter, 5.0 millimeter seg height or a lens type change. Pre-authorization may be required.
        - link "Learn More About Our Plan Options" [ref=f1e238] [cursor=pointer]:
          - /url: https://bcbsfepvision.com
    - generic [ref=f1e239]:
      - generic [ref=f1e240]:
        - heading "Your Responses" [level=2] [ref=f1e241]
        - separator [ref=f1e242]
      - paragraph [ref=f1e243]: To update your information, click the 'Edit' link next to the section you want to change.
    - generic [ref=f1e244]:
      - link "Previous Answer Section" [ref=f1e245] [cursor=pointer]:
        - /url: "#"
      - generic [ref=f1e247]:
        - generic [ref=f1e251]:
          - link [ref=f1e252] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e253]: Contact Lenses
          - list [ref=f1e254]:
            - listitem [ref=f1e255]: Lower allowance, lower premium
            - listitem [ref=f1e256]: No coverage for fitting and follow-up exam
        - generic [ref=f1e260]:
          - link [ref=f1e261] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e262]: Vision Costs
          - list [ref=f1e263]:
            - listitem [ref=f1e264]: 1 out of 7 for my family would rather pay a higher premium
        - generic [ref=f1e268]:
          - link "Edit About You" [ref=f1e269] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading "About You" [level=3] [ref=f1e270]
          - list [ref=f1e271]:
            - listitem [ref=f1e272]: Federal employee
            - listitem [ref=f1e273]: Coverage for you and one other person
        - generic [ref=f1e277]:
          - link [ref=f1e278] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e279]: Future Needs
          - list [ref=f1e280]:
            - listitem [ref=f1e281]: None
        - generic [ref=f1e285]:
          - link [ref=f1e286] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e287]: Frames & Lenses
          - list [ref=f1e288]:
            - listitem [ref=f1e289]: Lower premium, lower allowance
            - listitem [ref=f1e290]: Higher copays, lower premium
        - generic [ref=f1e294]:
          - link [ref=f1e295] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e296]: Contact Lenses
          - list [ref=f1e297]:
            - listitem [ref=f1e298]: Lower allowance, lower premium
            - listitem [ref=f1e299]: No coverage for fitting and follow-up exam
        - generic [ref=f1e303]:
          - link [ref=f1e304] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e305]: Vision Costs
          - list [ref=f1e306]:
            - listitem [ref=f1e307]: 1 out of 7 for my family would rather pay a higher premium
        - generic [ref=f1e311]:
          - link [ref=f1e312] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e313]: About You
          - list [ref=f1e314]:
            - listitem [ref=f1e315]: Federal employee
            - listitem [ref=f1e316]: Coverage for you and one other person
        - generic [ref=f1e320]:
          - link [ref=f1e321] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e322]: Future Needs
          - list [ref=f1e323]:
            - listitem [ref=f1e324]: None
        - generic [ref=f1e328]:
          - link [ref=f1e329] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e330]: Frames & Lenses
          - list [ref=f1e331]:
            - listitem [ref=f1e332]: Lower premium, lower allowance
            - listitem [ref=f1e333]: Higher copays, lower premium
        - generic [ref=f1e337]:
          - link [ref=f1e338] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e339]: Contact Lenses
          - list [ref=f1e340]:
            - listitem [ref=f1e341]: Lower allowance, lower premium
            - listitem [ref=f1e342]: No coverage for fitting and follow-up exam
        - generic [ref=f1e346]:
          - link [ref=f1e347] [cursor=pointer]:
            - /url: "#"
            - text: Edit
          - heading [level=3] [ref=f1e348]: Vision Costs
          - list [ref=f1e349]:
            - listitem [ref=f1e350]: 1 out of 7 for my family would rather pay a higher premium
      - link "Next Answer Section" [ref=f1e351] [cursor=pointer]:
        - /url: "#"
    - generic [ref=f1e352]:
      - generic [ref=f1e353]:
        - heading "Good News! You're Eligible for Additional Coverage." [level=2] [ref=f1e354]
        - separator [ref=f1e355]
      - generic [ref=f1e356]:
        - generic [ref=f1e358]:
          - img "Icon showing a white tooth centered on a solid dark blue circle, symbolizing dental care or dentistry." [ref=f1e359]
          - heading [level=2] [ref=f1e360]:
            - text: AskBlue℠ BCBS FEP Dental Plan Finder
            - superscript [ref=f1e361]: ®
          - paragraph [ref=f1e362]: Based on your responses, you’re eligible for supplemental dental coverage through the Federal Employees Dental and Vision Insurance Program, or FEDVIP.
          - paragraph [ref=f1e363]: Whether you're looking for routine preventive cleanings and X-rays or more in-depth procedures like crowns or bridges, answer a few questions in our tool to see which of our dental plans best fits your oral care needs.
          - link "Find a Dental Plan" [ref=f1e364] [cursor=pointer]:
            - /url: https://askblue.bcbsfepdental.com/
        - generic [ref=f1e366]:
          - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare." [ref=f1e367]
          - heading [level=2] [ref=f1e368]:
            - text: AskBlue℠ FEP Medical Plan Finder
            - superscript [ref=f1e369]: ®
          - paragraph [ref=f1e370]: According to your answers, you’re also eligible for medical coverage from the Blue Cross and Blue Shield Service Benefit Plan, also known as the Federal Employee Program.
          - paragraph [ref=f1e371]: From regular checkups and exams to testing and procedures, everyone’s medical needs are different. After you answer a few questions, we’ll find the right BCBS FEP medical plan for your needs.
          - link "Find a Medical Plan" [ref=f1e372] [cursor=pointer]:
            - /url: https://askblue.fepblue.org/
    - generic [ref=f1e374]:
      - img "Smiling person in glasses and blue jacket sits on a park bench, talking on the phone." [ref=f1e376]
      - generic [ref=f1e378]:
        - heading "Have a Question?" [level=2] [ref=f1e379]
        - paragraph [ref=f1e380]:
          - generic [ref=f1e381]:
            - text: From your mobile phone, you can click-to-call us at
            - link "1-888-550-BLUE (2583)" [ref=f1e382] [cursor=pointer]:
              - /url: tel:18885502583
            - text: "(TTY: 1-800-523-2847) 8 a.m. to 9 p.m. ET, Mon.-Fri.; 10 a.m. to 2 p.m. ET, Sat.; Closed Sun."
        - link "Contact Us" [ref=f1e383] [cursor=pointer]:
          - /url: https://fepbluevision.com/contact
    - button "Back to Top" [ref=f1e384] [cursor=pointer]:
      - img "Back to Top Arrow" [ref=f1e385]
  - contentinfo [ref=f1e387]:
    - link [ref=f1e388] [cursor=pointer]:
      - /url: https://bcbsfepvision.com/
      - img "BlueCross BlueShield FEP Vision Home" [ref=f1e389]
    - img "FEDVIP logo" [ref=f1e390]
    - list [ref=f1e391]:
      - listitem [ref=f1e392]:
        - link "bcbsfepvision.com" [ref=f1e393] [cursor=pointer]:
          - /url: https://bcbsfepvision.com/
      - listitem [ref=f1e394]:
        - link "Plan Options" [ref=f1e395] [cursor=pointer]:
          - /url: https://fepbluevision.com/benefit-info
      - listitem [ref=f1e396]:
        - link "Contact Us" [ref=f1e397] [cursor=pointer]:
          - /url: https://fepbluevision.com/contact
      - listitem [ref=f1e398]:
        - link "Legal" [ref=f1e399] [cursor=pointer]:
          - /url: https://fepbluevision.com/legal/
    - separator [ref=f1e400]
    - generic [ref=f1e401]:
      - generic [ref=f1e402]:
        - paragraph [ref=f1e403]: This is a summary of the many features and benefits of BCBS FEP Vision®. For a complete description, please view the benefit brochure.
        - paragraph [ref=f1e404]: The Blue Cross® and Blue Shield® words and symbols and BCBS FEP Vision® are all trademarks owned by Blue Cross Blue Shield Association.
        - paragraph [ref=f1e405]: The Blue Cross Blue Shield Association is an association of independent, locally operated Blue Cross and Blue Shield companies.
        - paragraph [ref=f1e406]:
          - superscript [ref=f1e407]: ©
          - text: 2026 Blue Cross Blue Shield Association. All rights reserved.
      - list [ref=f1e408]:
        - listitem [ref=f1e409]:
          - link [ref=f1e410] [cursor=pointer]:
            - /url: https://www.facebook.com/fepblue
            - img "Facebook icon" [ref=f1e411]
        - listitem [ref=f1e412]:
          - link [ref=f1e413] [cursor=pointer]:
            - /url: https://www.youtube.com/user/fepblue
            - img "Youtube icon" [ref=f1e414]
        - listitem [ref=f1e415]:
          - link [ref=f1e416] [cursor=pointer]:
            - /url: https://www.instagram.com/fepblue/
            - img "Instagram icon" [ref=f1e417]
        - listitem [ref=f1e418]:
          - link [ref=f1e419] [cursor=pointer]:
            - /url: https://www.linkedin.com/company/fepblue/
            - img "Linkedin icon" [ref=f1e420]
```

# Test source

```ts
  110 |             await expectDesignText(page, `${design.summary.plans[plan].name} overview`, [
  111 |                 `${design.summary.plans[plan].name} Overview`, ...design.summary.overview, ...design.summary.blue365,
  112 |             ]);
  113 |         });
  114 |     }
  115 | });
  116 | 
  117 | test('DSN-17 Closed Season enrollment block matches the design', tags('DSN-17'), async ({ page }) => {
  118 |     test.skip(isOpenSeason(), 'Closed Season content only shows outside Open Season');
  119 |     await toSummary(page, 'standardOption');
  120 |     await expectDesignText(page, 'Closed Season enrollment', design.summary.enrollmentClosed);
  121 | });
  122 | 
  123 | test('DSN-18 Open Season enrollment block matches the design', tags('DSN-18'), async ({ page }) => {
  124 |     test.skip(!isOpenSeason(), 'Open Season content only shows Nov 9 - Dec 14, 2026');
  125 |     await toSummary(page, 'standardOption');
  126 |     await expectDesignText(page, 'Open Season enrollment', [...design.summary.enrollmentOpen, ...design.summary.faqOpen]);
  127 | });
  128 | 
  129 | test('DSN-19 Good News boxes describe Dental and Medical with the right buttons', tags('DSN-19'), async ({ page }) => {
  130 |     await toSummary(page, 'standardOption');
  131 |     const g = design.summary.goodNews;
  132 |     await expectDesignText(page, 'Good News', [g.heading, ...g.dental, ...g.medical]);
  133 |     await expect.soft(page.getByRole('link', { name: 'Find a Dental Plan' }), 'Find a Dental Plan').toHaveAttribute('href', /bcbsfepdental\.com/);
  134 |     await expect.soft(page.getByRole('link', { name: 'Find a Medical Plan' }), 'Find a Medical Plan').toHaveAttribute('href', /fepblue\.org/);
  135 | });
  136 | 
  137 | test('DSN-20 Your Responses has a tile with an Edit control for every step', tags('DSN-20'), async ({ page }) => {
  138 |     await toSummary(page, 'standardOption');
  139 |     await expectDesignText(page, 'Your Responses', [...design.summary.responses, ...design.summary.responseSections]);
  140 |     const missing: string[] = [];
  141 |     for (const section of design.summary.responseSections) {
  142 |         if (!(await page.getByRole('link', { name: `Edit ${section}` }).or(page.getByRole('button', { name: `Edit ${section}` })).count())) missing.push(section);
  143 |     }
  144 |     expect.soft(missing, 'Your Responses: tiles without an Edit control').toEqual([]);
  145 | });
  146 | 
  147 | // ---------------------------------------------------------------- Summary: Vision specifics
  148 | 
  149 | test('DSN-37 "About" text and bullets match the design for Standard and High Option', tags('DSN-37'), async ({ page }) => {
  150 |     for (const plan of ['standardOption', 'highOption'] as Plan[]) {
  151 |         await test.step(design.summary.plans[plan].name, async () => {
  152 |             await toSummary(page, plan);
  153 |             await expectDesignText(page, `About ${design.summary.plans[plan].name}`, design.summary.plans[plan].about);
  154 |         });
  155 |     }
  156 | });
  157 | 
  158 | test('DSN-38 BENEFEDS enrollment details and FAQs match the design', tags('DSN-38'), async ({ page }) => {
  159 |     await toSummary(page, 'standardOption');
  160 |     await expectDesignText(page, 'Enrollment and FAQs', [...design.summary.enrollmentClosed.slice(4), ...design.summary.faq]);
  161 |     await expect.soft(page.getByRole('link', { name: /BENEFEDS\.gov/ }), 'BENEFEDS.gov link').toHaveAttribute('href', /benefeds/i);
  162 |     await expect.soft(page.getByRole('link', { name: /1-877-888-FEDS/ }), 'BENEFEDS phone link').toHaveAttribute('href', /tel:/);
  163 | });
  164 | 
  165 | test('DSN-39 "Explore Your Plan Options" table matches the design', tags('DSN-39'), async ({ page }) => {
  166 |     await toSummary(page, 'standardOption');
  167 |     const p = design.summary.planOptions;
  168 |     await expectDesignText(page, 'Explore Your Plan Options', [...p.intro, ...p.notes, p.link]);
  169 |     await expectDesignTable(page, 'Vision plan options', p.rows);
  170 | });
  171 | 
  172 | test('DSN-40 "See if Your Provider is in Our Network" matches the design', tags('DSN-40'), async ({ page }) => {
  173 |     await toSummary(page, 'standardOption');
  174 |     await expectDesignText(page, 'Find a Provider', design.summary.findProvider);
  175 | });
  176 | 
  177 | test('DSN-44 "Have a Question?" block shows the phone, TTY, hours and Contact Us', tags('DSN-44'), async ({ page }) => {
  178 |     await toSummary(page, 'standardOption');
  179 |     await expectDesignText(page, 'Have a Question', design.summary.help);
  180 |     await expect.soft(page.getByRole('link', { name: /1-855-550-BLUE/ }), 'Phone link').toHaveAttribute('href', /tel:/);
  181 | });
  182 | 
  183 | test('DSN-45 Footer disclaimer matches the design', tags('DSN-45'), async ({ welcomePage, page }) => {
  184 |     await expectDesignText(page.getByRole('contentinfo'), 'Vision footer disclaimer', design.entry.footerDisclaimer);
  185 | });
  186 | 
  187 | test('DSN-46 Progress bar lists the six steps', tags('DSN-46'), async ({ welcomePage, page }) => {
  188 |     await welcomePage.navigateToNextPage(true);
  189 |     await expectDesignText(page, 'Progress bar', design.progressBar);
  190 | });
  191 | 
  192 | test('DSN-47 On mobile, plan options show as High / Standard tabs with Best Match on the recommended plan', tags('DSN-47'), async ({ page }) => {
  193 |     await page.setViewportSize({ width: 375, height: 812 });
  194 |     await toSummary(page, 'standardOption');
  195 |     // The live switcher is a <nav> list rather than tab/button roles, so find it by its text.
  196 |     const switcher = page.getByRole('navigation').filter({ hasText: design.mobilePlanTabs.tabs[0] }).filter({ hasText: design.mobilePlanTabs.tabs[1] }).first();
  197 |     const tab = (name: string) => switcher.getByText(name, { exact: true });
  198 |     const column = (name: string) => page.getByRole('columnheader', { name, exact: true });
  199 |     await expect(switcher, 'Mobile High / Standard plan switcher').toBeVisible();
  200 | 
  201 |     await expect.soft(column('Standard Option'), 'Recommended plan column shows first').toBeVisible();
  202 |     await expect.soft(column('High Option'), 'Only one plan column shows at a time').toBeHidden();
  203 |     await expect.soft(page.getByRole('columnheader', { name: /Best Match/ }), 'Best Match on the recommended plan').toBeVisible();
  204 | 
  205 |     await tab('High Option').click();
  206 |     await expect.soft(column('High Option'), 'High Option tab shows the High Option column').toBeVisible();
  207 |     await expect.soft(column('Standard Option'), 'High Option tab hides the Standard Option column').toBeHidden();
  208 | 
  209 |     const roles = await switcher.getByRole('tab').or(switcher.getByRole('button')).or(switcher.getByRole('link')).count();
> 210 |     expect.soft(roles, 'Accessibility: plan switcher items should be tabs or buttons, not plain text').toBeGreaterThan(0);
      |                                                                                                        ^ Error: Accessibility: plan switcher items should be tabs or buttons, not plain text
  211 | });
  212 | 
  213 | // ---------------------------------------------------------------- PDF download and print
  214 | 
  215 | test('DSN-41 Download saves the results as a PDF', tags('DSN-41'), async ({ page }) => {
  216 |     await toSummary(page, 'standardOption');
  217 |     await downloadResultsPdf(page);
  218 | });
  219 | 
  220 | test('DSN-42 Downloaded PDF has the recommended plan, 2027 premium and key sections', tags('DSN-42'), async ({ page }) => {
  221 |     await toSummary(page, 'standardOption');
  222 |     const text = await pdfText(await downloadResultsPdf(page));
  223 |     expectPdfText(text, 'Results PDF', [design.summary.plans.standardOption.name, ...design.pdf]);
  224 | });
  225 | 
  226 | test('DSN-43 Print opens the browser print dialog', tags('DSN-43'), async ({ page }) => {
  227 |     await toSummary(page, 'standardOption');
  228 |     await stubPrint(page);
  229 |     await expect(saveResultsControl(page, 'Print'), 'Design: "Save your results: Print" control').toBeVisible();
  230 |     const popup = page.waitForEvent('popup', { timeout: 5_000 }).catch(() => null);
  231 |     await saveResultsControl(page, 'Print').click();
  232 |     const opened = await popup;
  233 |     expect(opened !== null || (await printCalls(page)) > 0, 'Print should open the print dialog or a printable PDF').toBe(true);
  234 | });
  235 | 
```