# 2027 results PDF - Figma design check (medical, dental, vision)

Source: Figma board 'BCBS FEP - 2026 AskBlue Plan Finder', Medical > Summary Page,
frames `BCBS FEP Medical Plan Finder Print PDF_<Plan>_<Member>_<OPEN|CLOSED>`.
Read 2026-10-05 through view-only access (screenshots; no export available).

## Frames covered (22)

| Member type  | Plans                   | Pages | Notes |
|--------------|-------------------------|-------|-------|
| Employed FEHB | Focus, Basic, Standard | 6 | |
| Retired FEHB  | Basic, Standard        | 7 | MPDP for FEHB (Basic/Standard columns). No Focus frames ("FEP MPDP is not available for FEHB Blue Focus members"). OPM phone + retire@opm.gov instead of "Enroll Through Your Agency". |
| Employed PSHB | Focus, Basic, Standard | 7 | PSHB cost table (kids/adults copays, $5,000 maternity, $600 admission, 15% lab). |
| Retired PSHB  | Focus, Basic, Standard | 8 | Adds MPDP for PSHB (Focus/Basic/Standard columns). |

Each in an OPEN and a CLOSED version; CLOSED differs only on page 2 (All About Enrollment).

## Mistakes in the Figma frames (raise with design)

The tests expect the corrected value where it's unambiguous, so these would
also fail against a PDF built exactly as drawn.

| ID | Where | Design shows | Expected |
|----|-------|--------------|----------|
| PDF-D1 | Page 2 "How to Enroll", every frame | `<Plan> 33F` (33F = PSHB Standard, Self + One) | The recommended plan's Self + One code, same as page 1 - 33F is only right in the Standard PSHB frames |
| PDF-D2 | ~~Page 1 "Enrollment Code", PSHB frames~~ | Focus 35C, Basic 33C, Standard 33F | **Withdrawn 2026-10-05** - these are the correct Self + One codes per the official PSHB rates. The earlier rates data had Standard/Basic and Self + One/Family swapped (now fixed in `medical.rates.json`). FEHB 133/113/106 are also correct. |
| PDF-D3 | Under the cost table, every Basic and Standard frame | "Learn More About BCBS FEP Blue Focus" | "Learn More About BCBS FEP Blue Basic/Standard" |
| PDF-D4 | Page 2, CLOSED frames for Basic and Standard | Open Season intro "Enrolling is easy..." and heading "How to Enroll" | "Enrollment is currently closed, but you can still learn more..." and "Have a Qualifying Life Event?" (as in Focus CLOSED frames and the web design) |
| PDF-D5 | PSHB "About FEP Blue Basic" | "This plan is a great for people with Medicare..." | Typo - intended wording needed (also in web design; test matches the design text for now) |
| PDF-D6 | Focus_Retired PSHB frames | Focus recommended for a retiree with Medicare A and/or B | The recommendation logic never gives Focus with Medicare; frames can't be produced live (checked in file mode only) |
| PDF-D7 | "Your Responses", every frame | Same mock answers everywhere (chronic condition, surgery, specialty drugs, higher premium) | Should reflect the answers given; tests only check About You and Medicare |
| PDF-D8 | Closed Season FAQ "What is Open Season?" | "...those eligible for BCBS FEP..." | Web design says "...federal employees and retirees..." - confirm which |
| PDF-D9 | Employed PSHB "About" text | Medicare-oriented ("...when paired with Medicare Parts A and B") for a member with no Medicare | Confirm intended |

## Live run - 2026-10-05

`npx playwright test --project=medical --grep @DesignPdf`: 10 failed, 12 skipped.

- All 10 Closed Season frames that the flow can reach got to the Summary page with the
  right plan, then failed: `Design: "Save your results: Download" control - element not found`.
  The live site has no Download control yet, so no PDF content has been compared.
- Skipped: 11 Open Season frames (run Nov 9 - Dec 14, 2026) and Focus_Retired PSHB_CLOSED (PDF-D6).

The checker was validated with two Chromium-rendered sample PDFs for Basic_Retired PSHB_CLOSED:
one built from the expected content passed; one built as drawn in Figma failed with exactly
PDF-D1, D3 and D4 (re-run 2026-10-05 after the PSHB rates fix; page 1 code 33C now passes).

## Dental (4 frames, 5 pages)

Frames `BCBS FEP Dental Plan Finder Print PDF_<Standard|High> Option_<OPEN|CLOSED>`; expected content in
`test-data/design2027/pdf/dental.json`. Overview, enrollment, plan table and Good News match the dental web
design; the PDF has its own Your Responses intro ("...edit your responses in our portal."), help block
(Monday - Friday 8 a.m. to 8 p.m. ET, Saturday/Sunday Closed) and disclaimer.

| ID | Where | Issue |
|----|-------|-------|
| DPDF-D1 | Your Responses, every frame | Same mock answers in every frame - e.g. High Option PDF says "Lifetime maximum of $2,500 per person" (High's is $3,500). Only About You is checked. |
| DPDF-D2 | Open Season FAQ | "January 1, 2027.There is no waiting period" - missing space. |

## Vision (4 frames, 5 pages)

Frames `BCBS FEP Vision Plan Finder Print PDF_<Standard|High> Option_<OPEN|CLOSED>`; expected content in
`test-data/design2027/pdf/vision.json`. Where a frame words something differently from PageProof, either
wording passes (see `design2027-source-conflicts.md`).

| ID | Where | Issue |
|----|-------|-------|
| VPDF-D1 | Page 2, CLOSED frames | "Have a Qualifying Life Event?" text drops "You can enroll now." - the web designs (Figma and PageProof) and the dental PDF include it; the test expects it. |
| VPDF-D2 | Have a Question, every frame | Hours "Monday - Friday 8 a.m. to 9 p.m. ET / Saturday 10 a.m. to 2 p.m. ET"; PageProof web says "weekdays from 8am-8pm ET". Confirm the real hours. |
| VPDF-D3 | Overview / Good News | Frames mix sources: About Standard bullet 1, the plan table's $160 frame-allowance cell and Good News use Figma web wording, but the "$55 copay" bullet and High Option bullet 2 use PageProof wording. |
| VPDF-D4 | Open Season FAQ | "January 1, 2027.There is no waiting period" - missing space. |

## Dental + vision live run - 2026-10-05

`npx playwright test --project=dental --project=vision --grep @DesignPdf`: 4 failed, 4 skipped. Both Closed
Season frames per site reached the Summary page and failed on the missing Download control; Open Season
frames skipped. Checker validated with Chromium sample PDFs: dental High Option_OPEN and vision Standard
Option_CLOSED built from the expected content passed; vision Standard Option_CLOSED drawn as in Figma failed
with exactly VPDF-D1.
