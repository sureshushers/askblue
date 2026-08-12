# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: askblue.spec.ts >> AboutYou Page- Questions Validation.
- Location: tests/askblue.spec.ts:47:5

# Error details

```
Error: Federal Agency Question text check

expect(locator).toBeVisible() failed

Locator: getByText('Tell us the federal agency you\'re currently working for or retired from.')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Federal Agency Question text check with timeout 5000ms
  - waiting for getByText('Tell us the federal agency you\'re currently working for or retired from.')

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
  - heading "First, tell us a little about yourself." [level=1]
  - paragraph: If you are a dependent, please answer these questions as though you are the primary contract holder.
  - group "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
    - text: Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?
    - paragraph
    - radiogroup "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
      - radio "Federal Employees Health Benefits (FEHB)":
        - insertion
        - text: Federal Employees Health Benefits (FEHB)
      - radio "Postal Service Health Benefits (PSHB)":
        - insertion
        - text: Postal Service Health Benefits (PSHB)
  - group "What is your current employment status?":
    - text: What is your current employment status?
    - paragraph
    - radiogroup "What is your current employment status?":
      - radio "I'm employed":
        - insertion
        - text: I'm employed
      - radio "I'm retired or plan to retire within the next 6 month":
        - insertion
        - text: I'm retired or plan to retire within the next 6 month
  - group "Who needs health care coverage in your household?":
    - text: Who needs health care coverage in your household?
    - paragraph
    - radiogroup "Who needs health care coverage in your household?":
      - radio "Only I need health care coverage.":
        - insertion
        - text: Only I need health care coverage.
      - radio "One other person and I need health care coverage.":
        - insertion
        - text: One other person and I need health care coverage.
      - radio "My family and I need health care coverage.":
        - insertion
        - text: My family and I need health care coverage.
  - heading "Keep in mind" [level=2]
  - text: As you answer the following questions, please be sure to keep your current and future needs in mind.
  - button "Previous"
  - button "Next" [disabled]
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

```
Error: Department of Defense radio button should be visible and enabled

expect(locator).toBeVisible() failed

Locator: getByRole('radio', { name: 'Department of Defense' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Department of Defense radio button should be visible and enabled with timeout 5000ms
  - waiting for getByRole('radio', { name: 'Department of Defense' })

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
  - heading "First, tell us a little about yourself." [level=1]
  - paragraph: If you are a dependent, please answer these questions as though you are the primary contract holder.
  - group "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
    - text: Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?
    - paragraph
    - radiogroup "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
      - radio "Federal Employees Health Benefits (FEHB)":
        - insertion
        - text: Federal Employees Health Benefits (FEHB)
      - radio "Postal Service Health Benefits (PSHB)":
        - insertion
        - text: Postal Service Health Benefits (PSHB)
  - group "What is your current employment status?":
    - text: What is your current employment status?
    - paragraph
    - radiogroup "What is your current employment status?":
      - radio "I'm employed":
        - insertion
        - text: I'm employed
      - radio "I'm retired or plan to retire within the next 6 month":
        - insertion
        - text: I'm retired or plan to retire within the next 6 month
  - group "Who needs health care coverage in your household?":
    - text: Who needs health care coverage in your household?
    - paragraph
    - radiogroup "Who needs health care coverage in your household?":
      - radio "Only I need health care coverage.":
        - insertion
        - text: Only I need health care coverage.
      - radio "One other person and I need health care coverage.":
        - insertion
        - text: One other person and I need health care coverage.
      - radio "My family and I need health care coverage.":
        - insertion
        - text: My family and I need health care coverage.
  - heading "Keep in mind" [level=2]
  - text: As you answer the following questions, please be sure to keep your current and future needs in mind.
  - button "Previous"
  - button "Next" [disabled]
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

```
Error: Department of Energy radio button should be visible and enabled.

expect(locator).toBeVisible() failed

Locator: getByRole('radio', { name: 'Department of Energy' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Department of Energy radio button should be visible and enabled. with timeout 5000ms
  - waiting for getByRole('radio', { name: 'Department of Energy' })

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
  - heading "First, tell us a little about yourself." [level=1]
  - paragraph: If you are a dependent, please answer these questions as though you are the primary contract holder.
  - group "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
    - text: Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?
    - paragraph
    - radiogroup "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
      - radio "Federal Employees Health Benefits (FEHB)":
        - insertion
        - text: Federal Employees Health Benefits (FEHB)
      - radio "Postal Service Health Benefits (PSHB)":
        - insertion
        - text: Postal Service Health Benefits (PSHB)
  - group "What is your current employment status?":
    - text: What is your current employment status?
    - paragraph
    - radiogroup "What is your current employment status?":
      - radio "I'm employed":
        - insertion
        - text: I'm employed
      - radio "I'm retired or plan to retire within the next 6 month":
        - insertion
        - text: I'm retired or plan to retire within the next 6 month
  - group "Who needs health care coverage in your household?":
    - text: Who needs health care coverage in your household?
    - paragraph
    - radiogroup "Who needs health care coverage in your household?":
      - radio "Only I need health care coverage.":
        - insertion
        - text: Only I need health care coverage.
      - radio "One other person and I need health care coverage.":
        - insertion
        - text: One other person and I need health care coverage.
      - radio "My family and I need health care coverage.":
        - insertion
        - text: My family and I need health care coverage.
  - heading "Keep in mind" [level=2]
  - text: As you answer the following questions, please be sure to keep your current and future needs in mind.
  - button "Previous"
  - button "Next" [disabled]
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

```
Error: Department of Veterans radio button should be visible and enabled.

expect(locator).toBeVisible() failed

Locator: getByRole('radio', { name: 'Department of Veterans Affairs' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Department of Veterans radio button should be visible and enabled. with timeout 5000ms
  - waiting for getByRole('radio', { name: 'Department of Veterans Affairs' })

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
  - heading "First, tell us a little about yourself." [level=1]
  - paragraph: If you are a dependent, please answer these questions as though you are the primary contract holder.
  - group "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
    - text: Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?
    - paragraph
    - radiogroup "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
      - radio "Federal Employees Health Benefits (FEHB)":
        - insertion
        - text: Federal Employees Health Benefits (FEHB)
      - radio "Postal Service Health Benefits (PSHB)":
        - insertion
        - text: Postal Service Health Benefits (PSHB)
  - group "What is your current employment status?":
    - text: What is your current employment status?
    - paragraph
    - radiogroup "What is your current employment status?":
      - radio "I'm employed":
        - insertion
        - text: I'm employed
      - radio "I'm retired or plan to retire within the next 6 month":
        - insertion
        - text: I'm retired or plan to retire within the next 6 month
  - group "Who needs health care coverage in your household?":
    - text: Who needs health care coverage in your household?
    - paragraph
    - radiogroup "Who needs health care coverage in your household?":
      - radio "Only I need health care coverage.":
        - insertion
        - text: Only I need health care coverage.
      - radio "One other person and I need health care coverage.":
        - insertion
        - text: One other person and I need health care coverage.
      - radio "My family and I need health care coverage.":
        - insertion
        - text: My family and I need health care coverage.
  - heading "Keep in mind" [level=2]
  - text: As you answer the following questions, please be sure to keep your current and future needs in mind.
  - button "Previous"
  - button "Next" [disabled]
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

```
Error: Department of Homeland Security radio button should be visible and enabled.

expect(locator).toBeVisible() failed

Locator: getByRole('radio', { name: 'Department of Homeland Security' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Department of Homeland Security radio button should be visible and enabled. with timeout 5000ms
  - waiting for getByRole('radio', { name: 'Department of Homeland Security' })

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
  - heading "First, tell us a little about yourself." [level=1]
  - paragraph: If you are a dependent, please answer these questions as though you are the primary contract holder.
  - group "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
    - text: Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?
    - paragraph
    - radiogroup "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
      - radio "Federal Employees Health Benefits (FEHB)":
        - insertion
        - text: Federal Employees Health Benefits (FEHB)
      - radio "Postal Service Health Benefits (PSHB)":
        - insertion
        - text: Postal Service Health Benefits (PSHB)
  - group "What is your current employment status?":
    - text: What is your current employment status?
    - paragraph
    - radiogroup "What is your current employment status?":
      - radio "I'm employed":
        - insertion
        - text: I'm employed
      - radio "I'm retired or plan to retire within the next 6 month":
        - insertion
        - text: I'm retired or plan to retire within the next 6 month
  - group "Who needs health care coverage in your household?":
    - text: Who needs health care coverage in your household?
    - paragraph
    - radiogroup "Who needs health care coverage in your household?":
      - radio "Only I need health care coverage.":
        - insertion
        - text: Only I need health care coverage.
      - radio "One other person and I need health care coverage.":
        - insertion
        - text: One other person and I need health care coverage.
      - radio "My family and I need health care coverage.":
        - insertion
        - text: My family and I need health care coverage.
  - heading "Keep in mind" [level=2]
  - text: As you answer the following questions, please be sure to keep your current and future needs in mind.
  - button "Previous"
  - button "Next" [disabled]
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

```
Test timeout of 30000ms exceeded.
```

```
Error: Department of Commerce radio button should be visible and enabled.

expect(locator).toBeVisible() failed

Locator: getByRole('radio', { name: 'Department of Commerce' })
Expected: visible
Error: element(s) not found

Call log:
  - Department of Commerce radio button should be visible and enabled. with timeout 5000ms
  - waiting for getByRole('radio', { name: 'Department of Commerce' })
  - Test ended.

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
  - heading "First, tell us a little about yourself." [level=1]
  - paragraph: If you are a dependent, please answer these questions as though you are the primary contract holder.
  - group "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
    - text: Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?
    - paragraph
    - radiogroup "Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?":
      - radio "Federal Employees Health Benefits (FEHB)":
        - insertion
        - text: Federal Employees Health Benefits (FEHB)
      - radio "Postal Service Health Benefits (PSHB)":
        - insertion
        - text: Postal Service Health Benefits (PSHB)
  - group "What is your current employment status?":
    - text: What is your current employment status?
    - paragraph
    - radiogroup "What is your current employment status?":
      - radio "I'm employed":
        - insertion
        - text: I'm employed
      - radio "I'm retired or plan to retire within the next 6 month":
        - insertion
        - text: I'm retired or plan to retire within the next 6 month
  - group "Who needs health care coverage in your household?":
    - text: Who needs health care coverage in your household?
    - paragraph
    - radiogroup "Who needs health care coverage in your household?":
      - radio "Only I need health care coverage.":
        - insertion
        - text: Only I need health care coverage.
      - radio "One other person and I need health care coverage.":
        - insertion
        - text: One other person and I need health care coverage.
      - radio "My family and I need health care coverage.":
        - insertion
        - text: My family and I need health care coverage.
  - heading "Keep in mind" [level=2]
  - text: As you answer the following questions, please be sure to keep your current and future needs in mind.
  - button "Previous"
  - button "Next" [disabled]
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
  65  |         this.txtHeader1 = page.getByText('First, tell us a little');
  66  |         this.txtHeader2 = page.getByText('about yourself.')
  67  |         this.txtHeader3 = page.getByText('If you are a dependent,');
  68  | 
  69  |         //Program question
  70  |         this.txtProgram = page.getByText('Are you enrolled through the Federal Employees Health Benefits (FEHB) or Postal Service Health Benefits (PSHB) Program?');
  71  |         this.rdoFederalEmployeesHealth = page.getByRole('radio', { name: 'Federal Employees Health Benefits (FEHB)' });
  72  |         this.rdoPostalServiceHealth = page.getByRole('radio', { name: 'Postal Service Health Benefits (PSHB)' });
  73  | 
  74  |         //Question 1 - Employment status
  75  |         this.txtEmploymentStatus = page.getByText('What is your current employment status?');
  76  |         this.rdoEmployed = page.getByRole('radio', { name: `I'm employed` });
  77  |         this.txtEmployed = this.rdoEmployed;
  78  |         this.rdoRetired = page.getByRole('radio', { name: `I'm retired or plan to retire` });
  79  |         this.txtRetired = this.rdoRetired;
  80  | 
  81  |         //Question 2 - Agency
  82  |         this.txtAgency = page.getByText(`Tell us the federal agency you're currently working for or retired from.`);
  83  |         this.rdoDepartmentOfDefense = page.getByRole('radio', { name: 'Department of Defense' });
  84  |         this.txtDepartmentOfDefense = this.rdoDepartmentOfDefense;
  85  |         this.rdoDepartmentOfEnengy = page.getByRole('radio', { name: 'Department of Energy' });
  86  |         this.txtDepartmentOfEnergy = this.rdoDepartmentOfEnengy;
  87  |         this.rdoDepartmentOfVeterans = page.getByRole('radio', { name: 'Department of Veterans Affairs' });
  88  |         this.txtDepartmentOfVeterans = this.rdoDepartmentOfVeterans;
  89  |         this.rdoDepartmentOfHomelandSecurity = page.getByRole('radio', { name: 'Department of Homeland Security' });
  90  |         this.txtDepartmentOfHomelandSecurity = this.rdoDepartmentOfHomelandSecurity;
  91  |         this.rdoDepartmentOfCommerce = page.getByRole('radio', { name: 'Department of Commerce' });
  92  |         this.txtDepartmentOfCommerce = this.rdoDepartmentOfCommerce;
  93  |         this.rdoDepartmentOfEnvironmentalProtection = page.getByRole('radio', { name: 'Environmental Protection Agency' });
  94  |         this.txtDepartmentOfEnvironmentalProtection = this.rdoDepartmentOfEnvironmentalProtection;
  95  |         this.rdoDepartmentOfHealthService = page.getByRole('radio', { name: 'Health and Human Services' });
  96  |         this.txtDepartmentOfHealthService = this.rdoDepartmentOfHealthService;
  97  |         this.rdoOthers = page.getByRole('radio', { name: 'Other', exact: true });
  98  |         this.txtOthers = this.rdoOthers;
  99  |         this.rdoNotSure = page.getByRole('radio', { name: `I'm Not Sure` });
  100 |         this.txtNotSure = this.rdoNotSure;
  101 | 
  102 |         //Question 3 - Who needs coverage
  103 |         this.txtWhoNeedsCoverage = page.getByText('Who needs health care coverage in your household?');
  104 |         this.rdoSelfOnly = page.getByRole('radio', { name: 'Only I need health care coverage.' });
  105 |         this.txtSelfOnly = this.rdoSelfOnly;
  106 |         this.rodSelfAndOne = page.getByRole('radio', { name: 'One other person and I need health care coverage.' });
  107 |         this.txtSelfAndOne = this.rodSelfAndOne;
  108 |         this.rdoFamily = page.getByRole('radio', { name: 'My family and I need health care coverage.' });
  109 |         this.txtFamily = this.rdoFamily;
  110 | 
  111 |         //Glossary Section
  112 |         this.txtKeepInMind = page.getByRole('heading', { name: 'Keep in mind' });
  113 |         this.txtMessage = page.getByText('As you answer the following');
  114 | 
  115 |         this.btnNext = page.getByRole('button', { name: 'Next' });
  116 | 
  117 |     }
  118 | 
  119 |     async clickNext(){
  120 |         await this.btnNext.click();
  121 |     }
  122 | 
  123 |     async getAllPageDetails(){
  124 |         // Legacy exploratory helper. There are now multiple <fieldset> groups on this
  125 |         // page (Program, Employment, Agency, Coverage), so a bare `fieldset` locator
  126 |         // resolves to more than one element and violates Playwright's strict mode on
  127 |         // `.click()`. Scope to the first group instead of asserting on all of them.
  128 |         await this.page.locator(`fieldset`).first().click()
  129 |     }
  130 | 
  131 |     async assertEyeBrow(){
  132 |         await expect.soft(this.txtEyeBrow,`AskBlue EyeBrow`).toBeVisible()
  133 |         await expect.soft(this.txtEyeBrow, `AskBlue EyeBrow`).toHaveText(`AskBlue BCBS FEP Medical Plan Finder`)
  134 |     }
  135 | 
  136 |     async assertHeroHeader(){
  137 |         await expect.soft(this.txtHeader1,`Hero Header 1`).toBeVisible()
  138 |         await expect.soft(this.txtHeader1, `Hero Header 1`).toHaveText(`First, tell us a little`)
  139 |         await expect.soft(this.txtHeader2,`Hero Header 2`).toBeVisible()
  140 |         await expect.soft(this.txtHeader2, `Hero Header 2`).toHaveText(`about yourself.`)
  141 |         await expect.soft(this.txtHeader3,`Secondary Header`).toBeVisible()
  142 |         await expect.soft(this.txtHeader3, `Secondary Header`).toHaveText(`If you are a dependent, please answer these questions as though you are the primary contract holder.`)
  143 | 
  144 |     }
  145 | 
  146 |     async assertProgramQuestion(){
  147 |         await expect.soft(this.txtProgram, 'Program question text check').toBeVisible()
  148 |         await expect.soft(this.rdoFederalEmployeesHealth, 'FEHB radio button should be visible and enabled.').toBeVisible()
  149 |         await expect.soft(this.rdoPostalServiceHealth, 'PSHB radio button should be visible and enabled.').toBeVisible()
  150 |     }
  151 | 
  152 |     async assertQuestionSection(){
  153 |         await this.assertProgramQuestion();
  154 | 
  155 |         await expect.soft(this.txtEmploymentStatus, 'Question on Employment status text check').toBeVisible()
  156 |         await expect.soft(this.rdoEmployed, 'I\'m employed radio button should be visible and enabled').toBeVisible()
  157 |         await expect.soft(this.rdoRetired, 'Retired radio button should be visible and enabled').toBeVisible()
  158 |         await expect.soft(this.rdoRetired, 'Retired radio button should be unchecked by default').toBeChecked({checked:false})
  159 | 
  160 |         await expect.soft(this.txtAgency, 'Federal Agency Question text check').toBeVisible()
  161 |         await expect.soft(this.rdoDepartmentOfDefense, 'Department of Defense radio button should be visible and enabled').toBeVisible()
  162 |         await expect.soft(this.rdoDepartmentOfEnengy, 'Department of Energy radio button should be visible and enabled.').toBeVisible();
  163 |         await expect.soft(this.rdoDepartmentOfVeterans, 'Department of Veterans radio button should be visible and enabled.').toBeVisible();
  164 |         await expect.soft(this.rdoDepartmentOfHomelandSecurity, 'Department of Homeland Security radio button should be visible and enabled.').toBeVisible();
> 165 |         await expect.soft(this.rdoDepartmentOfCommerce, 'Department of Commerce radio button should be visible and enabled.').toBeVisible();
      |                                                                                                                               ^ Error: Department of Commerce radio button should be visible and enabled.
  166 |         await expect.soft(this.rdoDepartmentOfEnvironmentalProtection, 'Department of Environment Protection radio button should be visible and enabled.').toBeVisible()
  167 |         await expect.soft(this.rdoDepartmentOfHealthService, 'Health and Human Service radio button should be visible and enabled.').toBeVisible()
  168 |         await expect.soft(this.rdoOthers, 'Others radio button should be visible and enabled.').toBeVisible()
  169 |         await expect.soft(this.rdoNotSure, 'I\'m not sure radio button should be visible and enabled.').toBeVisible();
  170 | 
  171 |         await expect.soft(this.txtWhoNeedsCoverage, 'Who needs coverage text check').toBeVisible()
  172 |         await expect.soft(this.rdoSelfOnly, 'Self Only radio button should be visible and enabled.').toBeVisible();
  173 |         await expect.soft(this.rodSelfAndOne, 'Self+1 radio button should be visible and enabled.').toBeVisible();
  174 |         await expect.soft(this.rdoFamily, 'Family radio button should be visible and enabled.').toBeVisible();
  175 |     }
  176 | 
  177 |     async assertGlossarySection(){
  178 |         await expect.soft(this.txtKeepInMind, 'Glossary Heading text check').toHaveText("Keep in mind");
  179 |         await expect.soft(this.txtMessage, 'Glossary Message text check').toHaveText('As you answer the following questions, please be sure to keep your current and future needs in mind.')
  180 |     }
  181 | 
  182 | 
  183 | 
  184 | 
  185 | }
  186 | 
```