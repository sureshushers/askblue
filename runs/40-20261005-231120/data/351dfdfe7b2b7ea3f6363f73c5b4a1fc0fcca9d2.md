# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests/medical/design2027.spec.ts >> DSN-24 Out-of-Pocket Cost Options table matches the design
- Location: tests/medical/design2027.spec.ts:187:5

# Error details

```
Error: Out-of-Pocket Cost Options: table does not match the design

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 18

- Array []
+ Array [
+   "row missing: \"Preventive care\"",
+   "\"Virtual doctor visits\" row missing: \"$0\"",
+   "\"Primary care doctor\" row missing: \"$10 per visit for the first 10 primary care and/or specialist visits for each person on your plan\"",
+   "\"Chiropractic care\" row missing: \"$25 for up to 10 total visits per year\"",
+   "\"Chiropractic care\" row missing: \"$35 for up to 20 total visits per year\"",
+   "\"Chiropractic care\" row missing: \"$30 for up to 12 total visits per year\"",
+   "row missing: \"Acupuncture care\"",
+   "row missing: \"Maternity care & family planning\"",
+   "row missing: \"Inpatient admission\"",
+   "row missing: \"Outpatient care\"",
+   "row missing: \"Surgeons\"",
+   "\"ER (Accidental injury)\" row missing: \"$0 within 72 hours of injury\"",
+   "\"ER (Accidental injury)\" row missing: \"$500 per day per facility\"",
+   "\"ER (Medical emergency)\" row missing: \"$500 per day per facility\"",
+   "\"Lab work\" row missing: \"$0 for first 10 specific lab tests\"",
+   "row missing: \"Diagnostic services\"",
+ ]
```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - main [ref=f1e3]:
    - generic [ref=f1e4]:
      - link "Skip to Main Content" [ref=f1e5] [cursor=pointer]:
        - /url: "#"
      - paragraph [ref=f1e7]: AskBlue BCBS FEP Medical Plan Finder
      - navigation [ref=f1e8]:
        - list [ref=f1e9]:
          - listitem [ref=f1e10] [cursor=pointer]:
            - generic [ref=f1e11]: About You
          - listitem [ref=f1e12] [cursor=pointer]:
            - generic [ref=f1e13]: Current Needs
          - listitem [ref=f1e14] [cursor=pointer]:
            - generic [ref=f1e15]: Future Needs
          - listitem [ref=f1e16] [cursor=pointer]:
            - generic [ref=f1e17]: Prescriptions
          - listitem [ref=f1e18] [cursor=pointer]:
            - generic [ref=f1e19]: Budget
          - listitem:
            - generic: Recommendation
    - generic [ref=f1e22]:
      - paragraph [ref=f1e23]: "We recommend:"
      - heading [level=1] [ref=f1e24]:
        - text: FEP Blue Basic
        - superscript [ref=f1e25]: ®
    - generic [ref=f1e27]:
      - button "Start over the questions" [ref=f1e31] [cursor=pointer]:
        - img "Start Over Icon" [ref=f1e32]
        - text: Start Over
      - generic [ref=f1e34]:
        - img "A blue circle with a white checkmark inside, symbolizing confirmation or completion." [ref=f1e35]
        - generic [ref=f1e36]:
          - heading "Your Results Are In!" [level=2] [ref=f1e37]
          - paragraph [ref=f1e38]: Based on your answers, we've found your best plan match. Check out your results below.
      - generic [ref=f1e40]:
        - button "View or Edit Your Responses" [ref=f1e41] [cursor=pointer]
        - button "Print your Result PDF" [ref=f1e43] [cursor=pointer]:
          - img "Download or Print Icon" [ref=f1e44]
          - text: Print Your Results
    - generic [ref=f1e45]:
      - generic [ref=f1e47]:
        - heading "FEP Blue Basic Overview" [level=2] [ref=f1e48]
        - paragraph [ref=f1e49]: Coverage for you and one other person
      - generic [ref=f1e51]:
        - generic [ref=f1e55]:
          - paragraph [ref=f1e56]: Your 2026 Premium
          - generic [ref=f1e57]: $319.25
          - paragraph [ref=f1e58]: Bi-Weekly (Self + One)
        - generic [ref=f1e60]:
          - paragraph [ref=f1e61]: Enrollment code
          - generic [ref=f1e62]: "113"
          - paragraph [ref=f1e63]: Enrollment code (Self + One)
        - generic [ref=f1e65]:
          - generic [ref=f1e66]:
            - img "Icon of a white stethoscope on a blue circular background. Represents medicine or healthcare." [ref=f1e67]
            - heading "About FEP Blue Basic" [level=2] [ref=f1e68]
          - paragraph [ref=f1e69]: This plan is a great choice for those who want a flexible plan and are okay with paying a bit more monthly.
          - list [ref=f1e70]:
            - listitem [ref=f1e71]: No referrals needed for specialists
            - listitem [ref=f1e72]: Flat copays for most services
          - generic [ref=f1e73]:
            - heading "Download Plan Details" [level=3] [ref=f1e74]
            - link "Download Icon 2026 BCBS FEP Blue Basic Brochure" [ref=f1e76] [cursor=pointer]:
              - /url: https://www.fepblue.org/-/media/PDFs/Brochures/Standard-and-Basic-brochure-2026.pdf
              - img "Download Icon" [ref=f1e77]
              - generic [ref=f1e78]: 2026 BCBS FEP Blue Basic Brochure
    - generic [ref=f1e79]:
      - generic [ref=f1e80]:
        - generic [ref=f1e81]:
          - heading "All About Enrollment" [level=2] [ref=f1e82]
          - separator [ref=f1e83]
        - paragraph [ref=f1e84]: Enrollment is currently closed, but you can still learn more about your plan options and the enrollment process below.
        - generic [ref=f1e85]:
          - paragraph [ref=f1e86]:
            - strong [ref=f1e87]: Enrollment is currently closed unless you have a qualifying life event.
          - paragraph [ref=f1e88]: Open Season typically runs from the second Monday in November to the second Monday in December each year.
        - generic [ref=f1e90]:
          - generic [ref=f1e92]:
            - generic [ref=f1e93]: Have a qualifying life event?
            - paragraph [ref=f1e94]:
              - text: You can enroll now. As a
              - strong [ref=f1e95]: federal employee
              - text: of the
              - strong [ref=f1e96]: Department of Energy
              - text: ", use the following enrollment code for your recommended plan to enroll."
            - generic [ref=f1e98]:
              - paragraph [ref=f1e101]:
                - strong [ref=f1e102]: FEP Blue Basic 113
              - link "Enroll Through Your Agency" [ref=f1e105] [cursor=pointer]:
                - /url: https://www.opm.gov/healthcare-insurance/healthcare/plan-information/doe-automated-systems
          - generic [ref=f1e107]:
            - generic [ref=f1e108]: Frequently Asked Questions
            - generic [ref=f1e109]:
              - paragraph [ref=f1e110]: "Q: What is a Qualifying Life Event (QLE)?"
              - paragraph [ref=f1e111]: "A: A qualifying life event enables you to change your plan outside of Open Season under certain circumstances, such as getting married, having a baby, getting divorced or a change in employment status."
              - paragraph [ref=f1e112]: "Q: What is Open Season?"
              - paragraph [ref=f1e113]: "A: Open Season is the annual enrollment period during which eligible federal employees, retirees, and annuitants can review, change, or enroll in, BCBS coverage. It typically runs from the second Monday in November to the second Monday in December."
              - paragraph [ref=f1e114]: "Q: I'm already a member - do I need to re-enroll every year?"
              - paragraph [ref=f1e115]: "A: No, your coverage will automatically carry over each year unless you decide to make a change."
              - paragraph [ref=f1e116]:
                - text: Learn more on our
                - link "Enrollment FAQs" [ref=f1e117] [cursor=pointer]:
                  - /url: https://www.fepblue.org/faqs/faq-enrollment
                - text: page
      - generic [ref=f1e120]:
        - generic [ref=f1e122]:
          - img "Blue circle with white 'Rx' symbol in the center, commonly associated with prescriptions and pharmacy." [ref=f1e123]
          - generic [ref=f1e124]:
            - heading "Check Medication Coverage and Costs" [level=2] [ref=f1e125]
            - paragraph [ref=f1e126]:
              - text: Use our
              - link "Prescription Drug Cost Tool" [ref=f1e127] [cursor=pointer]:
                - /url: https://www.fepblue.org/pilot/rx-cost-tool/search?defaultUY=true
              - text: to easily estimate what you'll owe at the pharmacy.
        - generic [ref=f1e129]:
          - img "Icon of a doctor wearing a head mirror in a white silhouette on a blue circle background, symbolizing medical services or healthcare." [ref=f1e130]
          - generic [ref=f1e131]:
            - heading "Find Doctors in the Nation's Largest Network" [level=2] [ref=f1e132]
            - paragraph [ref=f1e133]:
              - text: "See if your doctor is in our network: Use our"
              - link "National Doctor and Hospital Finder tool" [ref=f1e134] [cursor=pointer]:
                - /url: https://provider.fepblue.org/
              - text: now.
    - generic [ref=f1e136]:
      - generic [ref=f1e137]:
        - heading "Choosing the Right FEP Plan for You" [level=2] [ref=f1e138]
        - paragraph [ref=f1e139]: We've made choosing a plan easy. Below, you can explore an overview of your recommended plan or see what you'll owe with any plan option.
      - generic [ref=f1e140]:
        - generic [ref=f1e141] [cursor=pointer]: Recommended Plan Overview
        - generic [active] [ref=f1e142] [cursor=pointer]: Out-of-Pocket Cost Options
      - generic [ref=f1e143]:
        - table "Medical plan benefit comparison chart" [ref=f1e144]:
          - caption: Medical plan benefit comparison chart
          - rowgroup [ref=f1e145]:
            - row [ref=f1e146]:
              - cell [ref=f1e147]
              - columnheader [ref=f1e148]
              - columnheader [ref=f1e149]:
                - img "Best Match" [ref=f1e150]
                - text: Best Match
              - columnheader [ref=f1e151]
          - rowgroup [ref=f1e152]:
            - row [ref=f1e153]:
              - cell [ref=f1e154]
              - columnheader "FEP Blue Focus®" [ref=f1e155]:
                - generic [ref=f1e156]: FEP Blue Focus
                - superscript [ref=f1e158]: ®
              - columnheader "FEP Blue Basic®" [ref=f1e159]:
                - generic [ref=f1e160]: FEP Blue Basic
                - superscript [ref=f1e162]: ®
              - columnheader "FEP Blue Standard®" [ref=f1e163]:
                - generic [ref=f1e164]: FEP Blue Standard
                - superscript [ref=f1e166]: ®
          - rowgroup [ref=f1e167]:
            - row [ref=f1e168]:
              - rowheader [ref=f1e169]:
                - generic [ref=f1e170]:
                  - strong [ref=f1e171]: Virtual Doctor Visits Through Teladoc Health
                  - strong [ref=f1e172]:
                    - superscript [ref=f1e173]: ®
              - cell [ref=f1e174]:
                - generic [ref=f1e175]:
                  - text: you pay
                  - strong [ref=f1e176]: nothing
              - cell [ref=f1e177]:
                - generic [ref=f1e178]:
                  - text: you pay
                  - strong [ref=f1e179]: nothing
              - cell [ref=f1e180]:
                - generic [ref=f1e181]:
                  - text: you pay
                  - strong [ref=f1e182]: nothing
            - row [ref=f1e183]:
              - rowheader [ref=f1e184]:
                - strong [ref=f1e186]: Primary Care Doctor
              - cell [ref=f1e187]:
                - generic [ref=f1e188]:
                  - strong [ref=f1e189]: $10
                  - generic [ref=f1e190]:
                    - text: per visit for the first 10 primary and/or specialty care visits for each person on your plan
                    - superscript [ref=f1e191]: ✝
              - cell [ref=f1e192]:
                - generic [ref=f1e193]:
                  - strong [ref=f1e194]: $35
                  - generic [ref=f1e195]:
                    - text: copay
                    - superscript [ref=f1e196]: "1"
              - cell [ref=f1e197]:
                - generic [ref=f1e198]:
                  - strong [ref=f1e199]: $30
                  - text: copay
            - row [ref=f1e200]:
              - rowheader [ref=f1e201]:
                - strong [ref=f1e203]: Specialists
              - cell [ref=f1e204]:
                - generic [ref=f1e205]:
                  - strong [ref=f1e206]: $50
                  - generic [ref=f1e207]:
                    - text: copay
                    - superscript [ref=f1e208]: "1"
              - cell [ref=f1e209]:
                - generic [ref=f1e210]:
                  - strong [ref=f1e211]: $40
                  - text: copay
            - row [ref=f1e212]:
              - rowheader [ref=f1e213]:
                - strong [ref=f1e215]: Mental Health Visits
              - cell [ref=f1e216]:
                - generic [ref=f1e217]:
                  - strong [ref=f1e218]: $35
                  - text: copay
              - cell [ref=f1e219]:
                - generic [ref=f1e220]:
                  - strong [ref=f1e221]: $30
                  - text: copay
            - row [ref=f1e222]:
              - rowheader [ref=f1e223]:
                - strong [ref=f1e225]: Urgent Care Centers
              - cell [ref=f1e226]:
                - generic [ref=f1e227]:
                  - strong [ref=f1e228]: $25
                  - text: copay
              - cell [ref=f1e229]:
                - generic [ref=f1e230]:
                  - strong [ref=f1e231]: $50
                  - text: copay
              - cell [ref=f1e232]:
                - generic [ref=f1e233]:
                  - strong [ref=f1e234]: $30
                  - text: copay
            - row [ref=f1e235]:
              - rowheader [ref=f1e236]:
                - strong [ref=f1e238]: Chiropractic Care
              - cell [ref=f1e239]:
                - generic [ref=f1e240]:
                  - strong [ref=f1e241]: $25
                  - generic [ref=f1e242]:
                    - text: for up to 10 visits per year
                    - superscript [ref=f1e243]: 2,✝
              - cell [ref=f1e244]:
                - generic [ref=f1e245]:
                  - strong [ref=f1e246]: $35
                  - text: for up to 20 visits per year
              - cell [ref=f1e247]:
                - generic [ref=f1e248]:
                  - strong [ref=f1e249]: $30
                  - text: for up to 12 visits per year
            - row [ref=f1e250]:
              - rowheader [ref=f1e251]:
                - strong [ref=f1e253]: Maternity
              - cell [ref=f1e254]:
                - generic [ref=f1e255]:
                  - strong [ref=f1e256]: $0
                  - text: for doctor's visits
                  - strong [ref=f1e257]: $2,500
                  - text: for delivery
              - cell [ref=f1e258]:
                - generic [ref=f1e259]:
                  - strong [ref=f1e260]: $0
                  - text: for doctor's visits
                  - strong [ref=f1e261]: $0
                  - text: for delivery at Blue Distinction Center
                  - strong [ref=f1e262]: $425
                  - text: for delivery at all other facilities
              - cell [ref=f1e263]:
                - generic [ref=f1e264]:
                  - strong [ref=f1e265]: $0
                  - text: copay
            - row [ref=f1e266]:
              - rowheader [ref=f1e267]:
                - strong [ref=f1e269]: Inpatient Hospital
              - cell [ref=f1e270]:
                - generic [ref=f1e271]:
                  - strong [ref=f1e272]: 30%
                  - text: of coinsurance*
              - cell [ref=f1e273]:
                - generic [ref=f1e274]:
                  - strong [ref=f1e275]: $425
                  - text: per day; up to
                  - strong [ref=f1e276]: $2,975
                  - text: per admission
              - cell [ref=f1e277]:
                - generic [ref=f1e278]:
                  - strong [ref=f1e279]: $350
                  - text: copay
            - row [ref=f1e280]:
              - rowheader [ref=f1e281]:
                - strong [ref=f1e283]: Outpatient Hospital
              - cell [ref=f1e284]:
                - generic [ref=f1e285]:
                  - strong [ref=f1e286]: 30%
                  - generic [ref=f1e287]:
                    - text: of coinsurance
                    - superscript [ref=f1e288]: "*"
              - cell [ref=f1e289]:
                - generic [ref=f1e290]:
                  - strong [ref=f1e291]: $250
                  - generic [ref=f1e292]:
                    - text: per day per facility
                    - superscript [ref=f1e293]: "1"
              - cell [ref=f1e294]:
                - generic [ref=f1e295]:
                  - strong [ref=f1e296]: 15%
                  - text: of coinsurance*
            - row [ref=f1e297]:
              - rowheader [ref=f1e298]:
                - strong [ref=f1e300]: Surgery
              - cell [ref=f1e301]:
                - generic [ref=f1e302]:
                  - strong [ref=f1e303]: 30%
                  - generic [ref=f1e304]:
                    - text: of coinsurance
                    - superscript [ref=f1e305]: "*"
              - cell [ref=f1e306]:
                - generic [ref=f1e307]:
                  - strong [ref=f1e308]: $150
                  - generic [ref=f1e309]:
                    - text: per surgeon in an office
                    - superscript [ref=f1e310]: "1"
                  - strong [ref=f1e311]: $200
                  - generic [ref=f1e312]:
                    - text: per surgeon in other settings
                    - superscript [ref=f1e313]: "1"
              - cell [ref=f1e314]:
                - generic [ref=f1e315]:
                  - strong [ref=f1e316]: 15%
                  - text: of coinsurance*
            - row [ref=f1e317]:
              - rowheader [ref=f1e318]:
                - generic [ref=f1e319]:
                  - strong [ref=f1e320]: ER
                  - text: (accidental injury)
              - cell [ref=f1e321]:
                - generic [ref=f1e322]:
                  - strong [ref=f1e323]: $0
                  - text: within 72 hours
              - cell [ref=f1e324]:
                - generic [ref=f1e325]:
                  - strong [ref=f1e326]: $425
                  - text: per day per facility
              - cell [ref=f1e327]:
                - generic [ref=f1e328]:
                  - strong [ref=f1e329]: $0
                  - text: within 72 hours
            - row [ref=f1e330]:
              - rowheader [ref=f1e331]:
                - generic [ref=f1e332]:
                  - strong [ref=f1e333]: ER
                  - text: (medical emergency)
              - cell [ref=f1e334]:
                - generic [ref=f1e335]:
                  - strong [ref=f1e336]: 30%
                  - text: of coinsurance*
              - cell [ref=f1e337]:
                - generic [ref=f1e338]:
                  - strong [ref=f1e339]: $425
                  - text: per day per facility
              - cell [ref=f1e340]:
                - generic [ref=f1e341]:
                  - strong [ref=f1e342]: 15%
                  - text: of coinsurance*
            - row [ref=f1e343]:
              - rowheader [ref=f1e344]:
                - generic [ref=f1e345]:
                  - strong [ref=f1e346]: Lab Work
                  - text: (such as blood tests)
              - cell [ref=f1e347]:
                - generic [ref=f1e348]:
                  - strong [ref=f1e349]: $0
                  - text: for the first 10 specific lab tests**
              - cell [ref=f1e350]:
                - generic [ref=f1e351]:
                  - strong [ref=f1e352]: 20%
                  - generic [ref=f1e353]:
                    - text: of coinsurance
                    - superscript [ref=f1e354]: "1"
              - cell [ref=f1e355]:
                - generic [ref=f1e356]:
                  - strong [ref=f1e357]: 15%
                  - text: of coinsurance*
        - generic [ref=f1e359]:
          - text: If you have Medicare primary or receive care overseas, different cost share amounts may apply.* Deductible applies.
          - generic [ref=f1e360]:
            - superscript [ref=f1e361]: "1"
            - text: You pay 35% coinsurance for agents, drugs and/ or supplies you receive during your care.
          - text: ✝ You pay 30 % coinsurance for agents, drugs and / or supplies you receive during your care.** Please see brochure for covered lab services.
          - generic [ref=f1e362]:
            - superscript [ref=f1e363]: "2"
            - text: Up to 10 visits combined for chiropractic care and acupuncture.
        - link "Learn More About BCBS FEP Blue Basic" [ref=f1e365] [cursor=pointer]:
          - /url: https://www.fepblue.org/our-plans/basic-at-glance
    - generic [ref=f1e366]:
      - generic [ref=f1e367]:
        - heading "Your Responses" [level=2] [ref=f1e368]
        - separator [ref=f1e369]
      - paragraph [ref=f1e370]: To update your information, click the 'Edit' link next to the section you want to change.
    - generic [ref=f1e373]:
      - generic [ref=f1e377]:
        - link "Edit About You" [ref=f1e378] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "About You" [level=3] [ref=f1e379]
        - list [ref=f1e380]:
          - listitem [ref=f1e381]: FEHB
          - listitem [ref=f1e382]: Employed
          - listitem [ref=f1e383]: Department of Energy
          - listitem [ref=f1e384]: Coverage for you and one other person
      - generic [ref=f1e388]:
        - link "Edit Current Needs" [ref=f1e389] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Current Needs" [level=3] [ref=f1e390]
        - list [ref=f1e391]:
          - listitem [ref=f1e392]: No Medicare
          - listitem [ref=f1e393]: No chronic condition
      - generic [ref=f1e397]:
        - link "Edit Future Needs" [ref=f1e398] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Future Needs" [level=3] [ref=f1e399]
        - list [ref=f1e400]:
          - listitem [ref=f1e401]: See provider less than 10 times
          - listitem [ref=f1e402]: No upcoming surgery
          - listitem [ref=f1e403]: Not planning on giving birth
      - generic [ref=f1e407]:
        - link "Edit Prescriptions" [ref=f1e408] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Prescriptions" [level=3] [ref=f1e409]
        - list [ref=f1e410]:
          - listitem [ref=f1e411]: Generic drugs
          - listitem [ref=f1e412]: No specialty drugs
      - generic [ref=f1e416]:
        - link "Edit Budget" [ref=f1e417] [cursor=pointer]:
          - /url: "#"
          - text: Edit
        - heading "Budget" [level=3] [ref=f1e418]
        - list [ref=f1e419]:
          - listitem [ref=f1e420]: Predictable costs and no deductible
    - generic [ref=f1e421]:
      - generic [ref=f1e422]:
        - heading "Good News! You're Eligible for Additional Coverage." [level=2] [ref=f1e423]
        - separator [ref=f1e424]
      - generic [ref=f1e425]:
        - generic [ref=f1e427]:
          - img "Icon showing a white tooth centered on a solid dark blue circle, symbolizing dental care or dentistry." [ref=f1e428]
          - heading [level=2] [ref=f1e429]:
            - text: AskBlue℠ BCBS FEP Dental Plan Finder
            - superscript [ref=f1e430]: ®
          - paragraph [ref=f1e431]: Based on your responses, you’re eligible for supplemental dental coverage through the Federal Employees Dental and Vision Insurance Program, or FEDVIP.
          - paragraph [ref=f1e432]: Whether you're looking for routine preventive cleanings and X-rays or more in-depth procedures like crowns or bridges, answer a few questions in our tool to see which of our dental plans best fits your oral care needs.
          - link "Find a Dental Plan" [ref=f1e433] [cursor=pointer]:
            - /url: https://askblue.bcbsfepdental.com/
        - generic [ref=f1e435]:
          - img "A pair of dark blue eyeglasses icon centered on a light blue circular background, conveying clarity, focus, or vision." [ref=f1e436]
          - heading [level=2] [ref=f1e437]:
            - text: AskBlue℠ BCBS FEP Vision Plan Finder
            - superscript [ref=f1e438]: ®
          - paragraph [ref=f1e439]: Your answers show you’re eligible for supplemental vision coverage through the Federal Employees Dental and Vision Insurance Program, also known as FEDVIP.
          - paragraph [ref=f1e440]: When exploring vision coverage, know that BCBS FEP Vision offers vision plans with comprehensive vision care exams, lens treatments and designer frames. Just answer a few questions to find the vision plan that’s right for you.
          - link "Find a Vision Plan" [ref=f1e441] [cursor=pointer]:
            - /url: https://askblue.bcbsfepvision.com/
    - generic [ref=f1e443]:
      - img "A woman in a casual grey top sits at a desk, focused on her smartphone, illuminated by a bright desk lamp. She appears thoughtful and engaged." [ref=f1e445]
      - generic [ref=f1e447]:
        - heading "Have a Question?" [level=2] [ref=f1e448]
        - paragraph [ref=f1e449]:
          - generic [ref=f1e450]:
            - text: From your mobile phone, you can click-to-call the National Information Center at
            - link "1-800-411-BLUE (2583)" [ref=f1e451] [cursor=pointer]:
              - /url: tel:18004112583
            - text: weekdays from 8 a.m. to 8 p.m. Eastern time.
        - link "Contact Us" [ref=f1e452] [cursor=pointer]:
          - /url: https://www.fepblue.org/contact-us
    - button "Back to Top" [ref=f1e453] [cursor=pointer]:
      - img "Back to Top Arrow" [ref=f1e454]
  - contentinfo [ref=f1e456]:
    - link [ref=f1e457] [cursor=pointer]:
      - /url: https://www.fepblue.org/
      - img "Blue Cross Blue Shield Federal Employee Program Logo" [ref=f1e458]
    - list [ref=f1e459]:
      - listitem [ref=f1e460]:
        - link [ref=f1e461] [cursor=pointer]:
          - /url: https://www.facebook.com/fepblue
          - img "Facebook icon" [ref=f1e462]
      - listitem [ref=f1e463]:
        - link [ref=f1e464] [cursor=pointer]:
          - /url: https://www.youtube.com/user/fepblue
          - img "Youtube icon" [ref=f1e465]
      - listitem [ref=f1e466]:
        - link [ref=f1e467] [cursor=pointer]:
          - /url: https://www.instagram.com/fepblue/
          - img "Instagram icon" [ref=f1e468]
      - listitem [ref=f1e469]:
        - link [ref=f1e470] [cursor=pointer]:
          - /url: https://www.linkedin.com/company/fepblue/
          - img "Linkedin icon" [ref=f1e471]
    - list [ref=f1e472]:
      - listitem [ref=f1e473]:
        - link "fepblue.org" [ref=f1e474] [cursor=pointer]:
          - /url: https://www.fepblue.org/
      - listitem [ref=f1e475]:
        - link "Benefit Plans" [ref=f1e476] [cursor=pointer]:
          - /url: https://www.fepblue.org/our-plans/benefits-plan-overview
      - listitem [ref=f1e477]:
        - link "Contact Us" [ref=f1e478] [cursor=pointer]:
          - /url: https://www.fepblue.org/contact-us
      - listitem [ref=f1e479]:
        - link "Terms & Privacy" [ref=f1e480] [cursor=pointer]:
          - /url: https://www.fepblue.org/legal/terms-privacy
      - listitem [ref=f1e481]:
        - link "Rights & Responsibilities" [ref=f1e482] [cursor=pointer]:
          - /url: https://www.fepblue.org/legal/rights-responsibilities
      - listitem [ref=f1e483]:
        - link "Policies & Guidelines" [ref=f1e484] [cursor=pointer]:
          - /url: https://www.fepblue.org/legal/policies-guidelines
    - separator [ref=f1e485]
    - generic [ref=f1e487]:
      - paragraph [ref=f1e488]: "This is a summary of the features of the Blue Cross and Blue Shield Service Benefit Plan. Before making a final decision, please read the Plan's Federal Employees Health Benefits Program brochures (FEP Blue Standard® and FEP Blue Basic®: RI 71-005; FEP Blue Focus®: RI 71-017) and the Postal Service Health Benefits Program brochures (FEP Blue Standard® and FEP Blue Basic®: RI 71-020; FEP Blue Focus®: RI 71-025). All benefits are subject to the definitions, limitations and exclusions set forth in the brochures."
      - paragraph [ref=f1e489]: The FEP Medicare Prescription Drug Program (MPDP) is a prescription drug plan with a Medicare contract. Enrollment in MPDP depends on contract renewal.
      - paragraph [ref=f1e490]: The Blue Cross and Blue Shield Service Benefit Plan complies with applicable Federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability, or sex.
      - paragraph [ref=f1e491]: Para obtener asistencia en español, llame al servicio de atención al cliente al número que aparece en su tarjeta de identificación.
      - paragraph [ref=f1e492]: 請撥打您 ID 卡上的客服號碼以尋求中文協助。
      - paragraph [ref=f1e493]:
        - superscript [ref=f1e494]: ©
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
  32  |     expect.soft(missing, `${area}: design text not found on the page`).toEqual([]);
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
> 58  |     expect.soft(problems, `${area}: table does not match the design`).toEqual([]);
      |                                                                       ^ Error: Out-of-Pocket Cost Options: table does not match the design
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
  133 |     const present = unexpected.filter(e => pdf.includes(squash(e)));
  134 |     expect.soft(present, `${area}: text the design does not include was found in the PDF`).toEqual([]);
  135 | }
  136 | 
  137 | /** Soft-asserts none of the codes appear as a standalone value (not part of a longer number). */
  138 | export function expectNoPdfCodes(text: string, area: string, codes: string[]) {
  139 |     const present = codes.filter(c => new RegExp(`(?<![0-9])${c}(?![0-9])`).test(text));
  140 |     expect.soft(present, `${area}: codes that don't belong in this PDF were found`).toEqual([]);
  141 | }
  142 | 
  143 | /**
  144 |  * Checks a table in the PDF row by row: rows are looked up in order after the table's
  145 |  * heading (`after`), each row's text runs from its label to the next row's label, and
  146 |  * every expected cell must appear in that stretch.
  147 |  */
  148 | export function expectPdfTable(text: string, area: string, rows: Record<string, string[]>, after?: string) {
  149 |     const pdf = squash(text);
  150 |     const labels = Object.keys(rows);
  151 |     let from = after ? Math.max(pdf.indexOf(squash(after)), 0) : 0;
  152 |     const starts = labels.map(label => {
  153 |         const at = pdf.indexOf(squash(label), from);
  154 |         if (at >= 0) from = at + squash(label).length;
  155 |         return at;
  156 |     });
  157 |     const problems: string[] = [];
  158 |     labels.forEach((label, i) => {
```