# 2027 design vs live site - results

Run: 2026-10-05 against the configured baseURLs (prod defaults unless PLAYWRIGHT_*_BASE_URL is set). Source of truth: Figma board 'BCBS FEP - 2026 AskBlue Plan Finder' (2027 designs).

**63 tests:** 6 passed, 51 failed (each failure is a design mismatch to raise), 6 skipped.

Full Playwright HTML report with failure screenshots: [design2027-report/index.html](design2027-report/index.html) (open with `npx playwright show-report defects/design2027-report`).

Re-run with `npx playwright test --grep @Design2027`, or one test with `--grep @DSN-24`. Expected values live in `test-data/design2027/*.json`. Page text is compared exactly; table cells ignore trailing full stops and footnote markers.

## Summary

| Site | Test | Result |
|---|---|---|
| medical | DSN-01 Landing page heading and "Just AskBlue" intro match the design | SKIP |
| medical | DSN-02 Plan finder cards list who each finder is available to and link to the right site | SKIP |
| medical | DSN-03 Eligibility help links to OPM.gov and BENEFEDS.gov and the footer disclaimer is shown | SKIP |
| medical | DSN-04 Medical start page matches the design | FAIL |
| medical | DSN-11 Medical footer links and social icons match the design | FAIL |
| medical | DSN-12 Download opens the "Email your results" modal with the design fields | FAIL |
| medical | DSN-13 Email modal will not submit with missing or invalid details | FAIL |
| medical | DSN-14 Closing the email modal returns to the Summary page | FAIL |
| medical | DSN-15 Summary header has Start Over and "Save your results: Download / Print" | FAIL |
| medical | DSN-16 Overview card shows 2027 premium, coverage sentence, enrollment code and 2027 brochure | FAIL |
| medical | DSN-17 Closed Season enrollment block matches the design | FAIL |
| medical | DSN-18 Open Season enrollment block matches the design | SKIP |
| medical | DSN-19 Good News boxes describe Dental and Vision with the right buttons | FAIL |
| medical | DSN-20 Your Responses has a tile with an Edit control for every step | FAIL |
| medical | DSN-21 "About <plan>" text and bullets match the design for each plan | FAIL |
| medical | DSN-22 Plan comparison cards show the design bullets and Best Match on the recommended plan only | FAIL |
| medical | DSN-23 "All of Our Plans Include" lists the four design items | FAIL |
| medical | DSN-24 Out-of-Pocket Cost Options table matches the design | FAIL |
| medical | DSN-25 Retired PSHB Basic shows the Medicare-specific "About" text | FAIL |
| medical | DSN-26 Retired PSHB shows the MPDP section with Focus, Basic and Standard columns | FAIL |
| medical | DSN-27 Retired FEHB shows the MPDP section with Basic and Standard columns only | FAIL |
| medical | DSN-28 FEHB Blue Focus never shows the MPDP section | PASS |
| medical | DSN-29 Employed FEHB has no MPDP section for any plan | PASS |
| medical | DSN-30 MPDP accordion collapses and expands | FAIL |
| medical | DSN-31 Retired FEHB enrollment shows the OPM retirement email link | PASS |
| medical | DSN-32 Help block shows Skye, the phone number, live-agent hours and Contact Us | FAIL |
| medical | DSN-41 Download saves the results as a PDF | FAIL |
| medical | DSN-42 Downloaded PDF has the recommended plan, 2027 premium, enrollment code and key sections | FAIL |
| medical | DSN-43 Print opens the browser print dialog | FAIL |
| dental | DSN-05 Dental start page matches the design | FAIL |
| dental | DSN-06 Dental member page matches the design | PASS |
| dental | DSN-07 Dental non-member page matches the design, including the video link | FAIL |
| dental | DSN-11 Dental footer links, FEDVIP logo and social icons match the design | FAIL |
| dental | DSN-15 Summary header has Start Over and "Save your results: Download / Print" | FAIL |
| dental | DSN-16 Overview card shows 2027 premium, coverage sentence and the Blue365 card | FAIL |
| dental | DSN-17 Closed Season enrollment block matches the design | FAIL |
| dental | DSN-18 Open Season enrollment block matches the design | SKIP |
| dental | DSN-19 Good News boxes describe Vision and Medical with the right buttons | FAIL |
| dental | DSN-20 Your Responses has a tile with an Edit control for every step | FAIL |
| dental | DSN-33 "About" text and bullets match the design for Standard and High Option | FAIL |
| dental | DSN-34 BENEFEDS enrollment details and FAQs match the design | FAIL |
| dental | DSN-35 "Explore Your Plan Options" table matches the design | FAIL |
| dental | DSN-36 Find a Dentist and the help block match the design | FAIL |
| dental | DSN-41 Download saves the results as a PDF | FAIL |
| dental | DSN-42 Downloaded PDF has the recommended plan, 2027 premium and key sections | FAIL |
| dental | DSN-43 Print opens the browser print dialog | FAIL |
| vision | DSN-08 Vision start page matches the design | FAIL |
| vision | DSN-09 Vision member page matches the design | PASS |
| vision | DSN-10 Vision non-member page matches the design, including the video link | FAIL |
| vision | DSN-11 Vision footer links, FEDVIP logo and social icons match the design | FAIL |
| vision | DSN-15 Summary header has Start Over and "Save your results: Download / Print" | FAIL |
| vision | DSN-16 Overview card shows 2027 premium, coverage sentence and the Blue365 card | FAIL |
| vision | DSN-17 Closed Season enrollment block matches the design | FAIL |
| vision | DSN-18 Open Season enrollment block matches the design | SKIP |
| vision | DSN-19 Good News boxes describe Dental and Medical with the right buttons | FAIL |
| vision | DSN-20 Your Responses has a tile with an Edit control for every step | FAIL |
| vision | DSN-37 "About" text and bullets match the design for Standard and High Option | FAIL |
| vision | DSN-38 BENEFEDS enrollment details and FAQs match the design | FAIL |
| vision | DSN-39 "Explore Your Plan Options" table matches the design | FAIL |
| vision | DSN-40 "See if Your Provider is in Our Network" matches the design | PASS |
| vision | DSN-41 Download saves the results as a PDF | FAIL |
| vision | DSN-42 Downloaded PDF has the recommended plan, 2027 premium and key sections | FAIL |
| vision | DSN-43 Print opens the browser print dialog | FAIL |

## Mismatches to raise

### [medical] DSN-04 Medical start page matches the design
- **Medical start page: design text not found on the page**
  - Welcome to AskBlue
  - Use our product selection tool to get a plan recommendation based on your healthcare needs.

### [medical] DSN-11 Medical footer links and social icons match the design
- **Medical footer: social icons from the design are missing**
  - X

### [medical] DSN-12 Download opens the "Email your results" modal with the design fields
- **Design: "Save your results: Download" control**
  - element not found on the page

### [medical] DSN-13 Email modal will not submit with missing or invalid details
- **Design: "Save your results: Download" control**
  - element not found on the page

### [medical] DSN-14 Closing the email modal returns to the Summary page
- **Design: "Save your results: Download" control**
  - element not found on the page

### [medical] DSN-15 Summary header has Start Over and "Save your results: Download / Print"
- **Summary header: design text not found on the page**
  - Save your results:
- **Download control**
  - element not found on the page
- **Print control**
  - element not found on the page

### [medical] DSN-16 Overview card shows 2027 premium, coverage sentence, enrollment code and 2027 brochure
- **FEP Blue Focus overview: design text not found on the page**
  - Coverage for you and one other person.
  - Your 2027 Premium
  - Bi-weekly (Self + One)
  - Enrollment Code
  - 2027 BCBS FEP Blue Focus Brochure
- **FEP Blue Basic overview: design text not found on the page**
  - Coverage for you and one other person.
  - Your 2027 Premium
  - Bi-weekly (Self + One)
  - Enrollment Code
  - 2027 BCBS FEP Blue Basic Brochure
- **FEP Blue Standard overview: design text not found on the page**
  - Coverage for you and one other person.
  - Your 2027 Premium
  - Bi-weekly (Self + One)
  - Enrollment Code
  - 2027 BCBS FEP Blue Standard Brochure

### [medical] DSN-17 Closed Season enrollment block matches the design
- **Closed Season enrollment: design text not found on the page**
  - Have a Qualifying Life Event?
  - A: Open Season is the annual period during which federal employees and retirees can enroll in, change or cancel their coverage. It typically runs from the second Monday in November through the second Monday in December.

### [medical] DSN-19 Good News boxes describe Dental and Vision with the right buttons
- **Good News: design text not found on the page**
  - You're eligible for supplemental dental coverage through the Federal Employees Dental and Vision Insurance Program, or FEDVIP.
  - You're eligible for supplemental vision coverage through the Federal Employees Dental and Vision Insurance Program, also known as FEDVIP.

### [medical] DSN-20 Your Responses has a tile with an Edit control for every step
- **Your Responses: design text not found on the page**
  - To update your information, click the 'Edit' button next to the section you want to change.

### [medical] DSN-21 "About <plan>" text and bullets match the design for each plan
- **About FEP Blue Focus: design text not found on the page**
  - This plan is great for individuals and families who mainly use their benefits for free preventive care and have minimal prescription needs.
- **About FEP Blue Basic: design text not found on the page**
  - This plan is a great choice for families and individuals who want a flexible plan and are okay with paying a bit more monthly.
  - No deductible
  - Broader prescription coverage
- **About FEP Blue Standard: design text not found on the page**
  - This plan is best for growing families or anyone who wants the broadest coverage with the flexibility to see both in- and out-of-network doctors.
  - Maternity, IVF and doula care fully covered
  - Access to FEP Mail Service Pharmacy

### [medical] DSN-22 Plan comparison cards show the design bullets and Best Match on the recommended plan only
- **Plan cards: design text not found on the page**
  - Mainly use free preventive care
  - Need fewer than 10 provider visits/year per member
  - Prefer generic drugs to help lower costs
  - Use in-network care only
  - Don't want a deductible
  - Need broader prescription coverage
  - See providers for more than 10 visits/year per member
  - Need chronic condition care
  - Take specialty drugs
  - Want access to FEP Mail Service Pharmacy
  - Are planning or growing your family and want maternity care fully covered + additional IVF and doula benefits
  - Want out-of-network coverage
- **Plan cards: design text not found on the page**
  - Mainly use free preventive care
  - Need fewer than 10 provider visits/year per member
  - Prefer generic drugs to help lower costs
  - Use in-network care only
  - Don't want a deductible
  - Need broader prescription coverage
  - See providers for more than 10 visits/year per member
  - Need chronic condition care
  - Take specialty drugs
  - Want access to FEP Mail Service Pharmacy
  - Are planning or growing your family and want maternity care fully covered + additional IVF and doula benefits
  - Want out-of-network coverage
- **Plan cards: design text not found on the page**
  - Mainly use free preventive care
  - Need fewer than 10 provider visits/year per member
  - Prefer generic drugs to help lower costs
  - Use in-network care only
  - Don't want a deductible
  - Need broader prescription coverage
  - See providers for more than 10 visits/year per member
  - Need chronic condition care
  - Take specialty drugs
  - Want access to FEP Mail Service Pharmacy
  - Are planning or growing your family and want maternity care fully covered + additional IVF and doula benefits
  - Want out-of-network coverage

### [medical] DSN-23 "All of Our Plans Include" lists the four design items
- **All of Our Plans Include: design text not found on the page**
  - Free preventive care
  - Worldwide coverage
  - Referral-free care from all providers
  - Exclusive health and wellness discounts through Blue365

### [medical] DSN-24 Out-of-Pocket Cost Options table matches the design
- **Out-of-Pocket Cost Options: table does not match the design**
  - row missing: "Preventive care"
  - "Virtual doctor visits" row missing: "$0"
  - "Primary care doctor" row missing: "$10 per visit for the first 10 primary care and/or specialist visits for each person on your plan"
  - "Chiropractic care" row missing: "$25 for up to 10 total visits per year"
  - "Chiropractic care" row missing: "$35 for up to 20 total visits per year"
  - "Chiropractic care" row missing: "$30 for up to 12 total visits per year"
  - row missing: "Acupuncture care"
  - row missing: "Maternity care & family planning"
  - row missing: "Inpatient admission"
  - row missing: "Outpatient care"
  - row missing: "Surgeons"
  - "ER (Accidental injury)" row missing: "$0 within 72 hours of injury"
  - "ER (Accidental injury)" row missing: "$500 per day per facility"
  - "ER (Medical emergency)" row missing: "$500 per day per facility"
  - "Lab work" row missing: "$0 for first 10 specific lab tests"
  - row missing: "Diagnostic services"

### [medical] DSN-25 Retired PSHB Basic shows the Medicare-specific "About" text
- **QLE (Retired PSHB): design text not found on the page**
  - You can enroll now. As a retired USPS employee of the U.S. Postal Service, use the following enrollment code for your recommended plan to enroll.

### [medical] DSN-26 Retired PSHB shows the MPDP section with Focus, Basic and Standard columns
- **MPDP (PSHB): design text not found on the page**
  - FEP Blue Focus MPDP Benefits
  - FEP Blue Basic MPDP Benefits
  - FEP Blue Standard MPDP Benefits
  - Every time you visit the pharmacy, don't forget to bring both your Medicare Part B card and your FEP card. This will help ensure your claims are processed correctly.
- **MPDP table (PSHB): table does not match the design**
  - "Retail Pharmacy" row missing: "Tier 1: $10"
  - "Retail Pharmacy" row missing: "Tier 2: $45"
  - "Retail Pharmacy" row missing: "Tier 3: 50%"
  - "Retail Pharmacy" row missing: "Tier 4: $75"
  - "Retail Pharmacy" row missing: "Tier 1: $5"
  - "Retail Pharmacy" row missing: "Tier 2: $35"
  - "Retail Pharmacy" row missing: "Tier 3: 50%"
  - "Retail Pharmacy" row missing: "Tier 4: $60"
  - "FEP Mail Service Pharmacy" row missing: "Tier 1: $15"
  - "FEP Mail Service Pharmacy" row missing: "Tier 2: $95"
  - "FEP Mail Service Pharmacy" row missing: "Tier 3: $175"
  - "FEP Mail Service Pharmacy" row missing: "Tier 4: $200"
  - "FEP Mail Service Pharmacy" row missing: "Tier 1: $5"
  - "FEP Mail Service Pharmacy" row missing: "Tier 2: $85"
  - "FEP Mail Service Pharmacy" row missing: "Tier 3: $125"
  - "FEP Mail Service Pharmacy" row missing: "Tier 4: $150"
  - row missing: "Annual pharmacy"

### [medical] DSN-27 Retired FEHB shows the MPDP section with Basic and Standard columns only
- **MPDP (FEHB): design text not found on the page**
  - FEP Blue Basic MPDP Benefits
  - FEP Blue Standard MPDP Benefits
  - Every time you visit the pharmacy, don't forget to bring both your Medicare Part B card and your FEP card. This will help ensure your claims are processed correctly.
- **MPDP table (FEHB): table does not match the design**
  - "Retail Pharmacy" row missing: "Tier 1: $10"
  - "Retail Pharmacy" row missing: "Tier 2: $45"
  - "Retail Pharmacy" row missing: "Tier 3: 50%"
  - "Retail Pharmacy" row missing: "Tier 4: $75"
  - "Retail Pharmacy" row missing: "Tier 1: $5"
  - "Retail Pharmacy" row missing: "Tier 2: $35"
  - "Retail Pharmacy" row missing: "Tier 3: 50%"
  - "Retail Pharmacy" row missing: "Tier 4: $60"
  - "FEP Mail Service Pharmacy" row missing: "Tier 1: $15"
  - "FEP Mail Service Pharmacy" row missing: "Tier 2: $95"
  - "FEP Mail Service Pharmacy" row missing: "Tier 3: $175"
  - "FEP Mail Service Pharmacy" row missing: "Tier 4: $200"
  - "FEP Mail Service Pharmacy" row missing: "Tier 1: $5"
  - "FEP Mail Service Pharmacy" row missing: "Tier 2: $85"
  - "FEP Mail Service Pharmacy" row missing: "Tier 3: $125"
  - "FEP Mail Service Pharmacy" row missing: "Tier 4: $150"
  - row missing: "Annual pharmacy"

### [medical] DSN-30 MPDP accordion collapses and expands
- **Accordion should toggle its content**
  - element not found on the page

### [medical] DSN-32 Help block shows Skye, the phone number, live-agent hours and Contact Us
- **Help block: design text not found on the page**
  - Have questions about your benefits, claims or coverage?
  - Talk to Skye.
  - Skye is our AI-powered virtual assistant, available 24/7 to help answer your questions. Call 800-411-BLUE (2583).
  - Prefer to speak with a live agent? Our live agents are available weekdays, 8 a.m. to 8 p.m. ET, excluding holidays.

### [medical] DSN-41 Download saves the results as a PDF
- **Design: "Save your results: Download" control**
  - element not found on the page

### [medical] DSN-42 Downloaded PDF has the recommended plan, 2027 premium, enrollment code and key sections
- **Design: "Save your results: Download" control**
  - element not found on the page

### [medical] DSN-43 Print opens the browser print dialog
- **Design: "Save your results: Print" control**
  - element not found on the page

### [dental] DSN-05 Dental start page matches the design
- **Dental start page: design text not found on the page**
  - Welcome to AskBlue

### [dental] DSN-07 Dental non-member page matches the design, including the video link
- **Dental non-member page: design text not found on the page**
  - Want to learn more about BCBS FEP Vision?
  - Watch this short video.
- **Video link**
  - element not found on the page

### [dental] DSN-11 Dental footer links, FEDVIP logo and social icons match the design
- **Dental footer links: design text not found on the page**
  - Polices
- **Dental footer: social icons from the design are missing**
  - X
  - Vimeo

### [dental] DSN-15 Summary header has Start Over and "Save your results: Download / Print"
- **Summary header: design text not found on the page**
  - Save your results:
  - Download
- **Download control**
  - element not found on the page
- **Print control**
  - element not found on the page

### [dental] DSN-16 Overview card shows 2027 premium, coverage sentence and the Blue365 card
- **Standard Option overview: design text not found on the page**
  - Coverage for you and one other person.
  - Your 2027 Premium
  - Bi-weekly (Self + One)
  - Exclusive Health & Wellness Savings for Members
  - With Blue365, you get discounts on everything from electric toothbrushes and teeth whitening products to gym memberships and more.
- **High Option overview: design text not found on the page**
  - Coverage for you and one other person.
  - Your 2027 Premium
  - Bi-weekly (Self + One)
  - Exclusive Health & Wellness Savings for Members
  - With Blue365, you get discounts on everything from electric toothbrushes and teeth whitening products to gym memberships and more.

### [dental] DSN-17 Closed Season enrollment block matches the design
- **Closed Season enrollment: design text not found on the page**
  - You can enroll now. As a federal employee, you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Dental.

### [dental] DSN-19 Good News boxes describe Vision and Medical with the right buttons
- **Good News: design text not found on the page**
  - You're eligible for supplemental vision coverage through the Federal Employees Dental and Vision Insurance Program, also known as FEDVIP.
  - You're eligible for medical coverage from the Blue Cross and Blue Shield Service Benefit Plan, also known as the Federal Employee Program.

### [dental] DSN-20 Your Responses has a tile with an Edit control for every step
- **Your Responses: design text not found on the page**
  - To update your information, click the 'Edit' button next to the section you want to change.

### [dental] DSN-33 "About" text and bullets match the design for Standard and High Option
- **About Standard Option: design text not found on the page**
  - About Standard Option
  - Great for people who mostly need routine checkups, cleanings and occasional fillings - and want to save with a lower monthly premium.
  - Coverage for basic, intermediate and major services with a $1,500 annual maximum per person when you see an in-network dentist
  - Coverage for orthodontic services with a $2,500 lifetime maximum per person when you see an in-network orthodontist
  - Download Plan Details
  - 2027 BCBS FEP Dental Brochure
- **About High Option: design text not found on the page**
  - About High Option
  - Best for people who expect more extensive dental work, like crowns, root canals, implants or braces - and want more coverage to help manage those costs.
  - An unlimited annual maximum for covered services when you see an in-network dentist
  - Lower cost-share, in or out-of-network
  - A $3,500 lifetime maximum per person for orthodontic services
  - Download Plan Details
  - 2027 BCBS FEP Dental Brochure

### [dental] DSN-34 BENEFEDS enrollment details and FAQs match the design
- **Enrollment and FAQs: design text not found on the page**
  - You can enroll now. As a federal employee, you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Dental.
  - A: The dependent age rule is set by OPM. Dependents of federal employees are covered up to age 22. Dependents of retired uniformed service members are covered up to age 21 (23 if in school). Under certain circumstances, coverage may continue for disabled children 22 or older who are incapable of self-support.

### [dental] DSN-35 "Explore Your Plan Options" table matches the design
- **Explore Your Plan Options: design text not found on the page**
  - Learn More About BCBS FEP Dental Plan Options
- **Dental plan options: table does not match the design**
  - "Class D (Orthodontic) Services" row missing: "We pay 50% up to $3,500 lifetime max per person."
  - "Class D (Orthodontic) Services" row missing: "We pay 50% up to $2,500 lifetime max per person."
  - "Class D (Orthodontic) Services" row missing: "We pay 50% up to $1,250 lifetime max per person."

### [dental] DSN-36 Find a Dentist and the help block match the design
- **Find a Dentist and help: design text not found on the page**
  - Have a question?
  - From your mobile phone, you can click-to-call us at 1-855-504-BLUE (2583) (TTY: 711) weekdays from 8am-8pm ET.

### [dental] DSN-41 Download saves the results as a PDF
- **Design: "Save your results: Download" control**
  - element not found on the page

### [dental] DSN-42 Downloaded PDF has the recommended plan, 2027 premium and key sections
- **Design: "Save your results: Download" control**
  - element not found on the page

### [dental] DSN-43 Print opens the browser print dialog
- **Design: "Save your results: Print" control**
  - element not found on the page

### [vision] DSN-08 Vision start page matches the design
- **Vision start page: design text not found on the page**
  - Welcome to AskBlue

### [vision] DSN-10 Vision non-member page matches the design, including the video link
- **Vision non-member page: design text not found on the page**
  - Want to learn more about BCBS FEP Vision?
  - Watch this short video.
- **Video link (ASKB-123)**
  - element not found on the page

### [vision] DSN-11 Vision footer links, FEDVIP logo and social icons match the design
- **Vision footer: social icons from the design are missing**
  - X
  - Vimeo

### [vision] DSN-15 Summary header has Start Over and "Save your results: Download / Print"
- **Summary header: design text not found on the page**
  - Save your results:
- **Download control**
  - element not found on the page
- **Print control**
  - element not found on the page

### [vision] DSN-16 Overview card shows 2027 premium, coverage sentence and the Blue365 card
- **Standard Option overview: design text not found on the page**
  - Coverage for you and one other person.
  - Your 2027 Premium
- **High Option overview: design text not found on the page**
  - Coverage for you and one other person.
  - Your 2027 Premium

### [vision] DSN-17 Closed Season enrollment block matches the design
- **Closed Season enrollment: design text not found on the page**
  - You can enroll now. As a Federal Employee, you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Vision.

### [vision] DSN-19 Good News boxes describe Dental and Medical with the right buttons
- **Good News: design text not found on the page**
  - You're eligible for supplemental dental coverage through the Federal Employees Dental and Vision Insurance Program, or FEDVIP.
  - You're eligible for medical coverage from the Blue Cross and Blue Shield Service Benefit Plan, also known as the Federal Employee Program.

### [vision] DSN-20 Your Responses has a tile with an Edit control for every step
- **Your Responses: design text not found on the page**
  - To update your information, click the 'Edit' button next to the section you want to change.

### [vision] DSN-37 "About" text and bullets match the design for Standard and High Option
- **About Standard Option: design text not found on the page**
  - Best for people who want a plan that covers basic vision services with access to over 245,000 eye care providers nationwide, fully-covered, comprehensive vision care exams and a lower premium.
  - New in 2027: Enjoy more value with a $160 frame allowance and 20% off charges over $160
  - Or, instead of frames, you can get $140 per calendar year toward contact lenses, plus 15% off charges over $140
  - You get set copays for lens treatments, so you always know what you'll pay
  - 2027 BCBS FEP Vision Brochure
- **About High Option: design text not found on the page**
  - $0 cost for transition lenses and standard progressive lenses, plus $50 off all other progressive lens tiers compared to the Standard Option lens pricing
  - 2027 BCBS FEP Vision Brochure

### [vision] DSN-38 BENEFEDS enrollment details and FAQs match the design
- **Enrollment and FAQs: design text not found on the page**
  - You can enroll now. As a Federal Employee, you'll use BENEFEDS, a secure, government-authorized online portal to enroll in BCBS FEP Vision.
  - A: The dependent age rule is set by OPM. Dependents of federal employees are covered up to age 22. Dependents of retired uniformed service members are covered up to age 21 (23 if in school). Under certain circumstances, coverage may continue for disabled children 22 or older who are incapable of self-support.

### [vision] DSN-39 "Explore Your Plan Options" table matches the design
- **Explore Your Plan Options: design text not found on the page**
  - New in 2027
  - Learn More About BCBS FEP Vision Plan Options
- **Vision plan options: table does not match the design**
  - "Frame Allowance" row missing: "You receive a $200 frame allowance toward provider-supplied frames, including eligible smart frames purchased from in-network providers, plus 20% off charges over $200."
  - "Frame Allowance" row missing: "Enjoy more value with a $160 frame allowance toward provider-supplied frames, including eligible smart frames purchased from in-network providers, plus 20% off charges over $160."
  - "Frame Allowance" row missing: "You receive a $210 frame allowance at MyEyeDr."

### [vision] DSN-41 Download saves the results as a PDF
- **Design: "Save your results: Download" control**
  - element not found on the page

### [vision] DSN-42 Downloaded PDF has the recommended plan, 2027 premium and key sections
- **Design: "Save your results: Download" control**
  - element not found on the page

### [vision] DSN-43 Print opens the browser print dialog
- **Design: "Save your results: Print" control**
  - element not found on the page

## Skipped

- DSN-01..03 Integrated Landing Page: needs PLAYWRIGHT_LANDING_URL (URL not known yet).
- DSN-18 Open Season blocks: run only Nov 9 - Dec 14, 2026 (DSN-17 Closed Season is skipped in that window instead).
