# 2027 design sources - Figma vs PageProof (vision)

Both are the source of truth for the 2027 tests:

- **Figma** board 'BCBS FEP - 2026 AskBlue Plan Finder' (Vision Entry + Summary pages)
- **PageProof** `Vision_Components_AskBluePlan_8.25.26.pdf` (component sheets: progress bar,
  shared + content components at 1280px and 375px)

Where they agree, the site must match. Where they differ, the site passes if it matches
either one, and the test report records which (`design-source` annotation). Run against a
single source with `DESIGN_SOURCE=figma` or `DESIGN_SOURCE=pageproof`.

## Conflicts to resolve with design

The live site (run 2026-10-05) matches **PageProof** on every conflict it shows.

| Where | Figma | PageProof | Live site |
|-------|-------|-----------|-----------|
| About Standard Option, bullet 1 | New in 2027: Enjoy more value with a $160 frame allowance and 20% off charges over $160 | NEW in 2027: Enjoy more value with a $160 frame allowance toward provider-supplied frames, including eligible smart frames purchased from in-network providers, plus 20% off charges over $160 | neither (wording differs from both) |
| About Standard Option, bullet 3 | You get set copays for lens treatments, so you always know what you'll pay | Contact lens evaluations are covered with a $55 copay for fitting and follow-up for non-specialty lenses | PageProof |
| About High Option, bullet 2 | $0 cost for transition lenses and standard progressive lenses, plus $50 off all other progressive lens tiers compared to the Standard Option lens pricing | $0 cost transition lenses and $50 off all progressive lenses compared to the Standard Option lens pricing | PageProof |
| Good News - Dental | You're eligible for supplemental dental coverage through the Federal Employees Dental and Vision Insurance Program, or FEDVIP. | Based on your responses, you're eligible for supplemental dental coverage through ... | PageProof |
| Good News - Medical | You're eligible for medical coverage from the Blue Cross and Blue Shield Service Benefit Plan, also known as the Federal Employee Program. | According to your answers, you're also eligible for medical coverage from ... + "From regular checkups and exams to testing and procedures, ..." | PageProof |

## Only in PageProof (now checked)

- Open Season enrollment: intro, BENEFEDS "How to Enroll" details, FAQ "When will my new 2027 coverage begin?" (DSN-18)
- Closed Season FAQ answer for "What is a Qualifying Life Event (QLE)?" (DSN-38)
- Plan options: High Option "Children 13 and Under" extra-pair wording; Standard "Pay nothing for Collection Frames ..." (DSN-39)
- "Have a Question?" block - 1-855-550-BLUE (2583), TTY 1-800-523-2847, 8am-8pm ET, Contact Us (DSN-44)
- Footer disclaimer, 4 lines (DSN-45)
- Progress bar: six steps (DSN-46)
- Mobile (375px): plan options switch between High / Standard tabs, one column at a time (DSN-47)

## Issues in PageProof itself

- Desktop Open Season FAQ: "your 2027 benefits will start on January 1, **202.**" (truncated year). The
  375px version says "January 1, 2027." - the tests expect 2027.

## Live-site findings from the new checks (2026-10-05)

- DSN-19 Good News now passes (it failed against Figma alone - the site follows PageProof).
- DSN-44: "From your mobile phone, you can click-to-call us at 1-855-550-BLUE (2583) (TTY: 1-800-523-2847) weekdays from 8am-8pm ET." not found, and the phone number isn't a tel: link.
- DSN-45 footer disclaimer and DSN-46 progress bar pass.
- DSN-47: mobile plan switcher works as designed, but its items are plain text in a list (no tab/button role) - not usable by keyboard or screen-reader users.
