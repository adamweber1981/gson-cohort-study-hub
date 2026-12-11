# Pharmacology Exam 5 validation

## Coverage

272 main-bank questions plus 15 standalone case questions. Cases do not enter standard or custom draws.

| Selectable prototype | Questions |
| --- | ---: |
| glipizide | 10 |
| metformin | 10 |
| empagliflozin | 10 |
| semaglutide | 10 |
| lispro | 10 |
| regular insulin | 10 |
| NPH insulin | 10 |
| insulin glargine | 10 |
| glucagon | 10 |
| D50W | 10 |
| levothyroxine | 10 |
| radioactive iodine | 10 |
| propylthiouracil (PTU) | 10 |
| baclofen | 10 |
| alendronate | 10 |
| morphine | 10 |
| tramadol | 10 |
| naloxone | 10 |
| propranolol | 10 |
| sumatriptan | 10 |
| finasteride | 10 |
| tamsulosin | 10 |
| oxybutynin | 10 |
| mirabegron | 10 |
| bethanechol | 10 |
| sildenafil | 10 |
| estrogen/progestin contraceptives | 10 |
| calcium and vitamin D | 2 |

Calcium and vitamin D have an eight-question shortfall against the minimum target of 10. The supplied materials support bone-health intake teaching and calcium separation from levothyroxine, but do not provide sufficient additional content for eight distinct items. No unsupported doses, toxicity thresholds, or administration rules were invented.

## Standard allocation

Each attempt has 50 questions: Endocrine 26 (52%), Pain/Musculoskeletal 12 (24%), GU/Reproductive 12 (24%). Classes are main topics; prototypes are selectable children. Custom selection is independent of standard quotas, with integer lengths 1 through the eligible count.

| Format (provider exhibits counted separately) | Bank count | Standard minimum–maximum |
| --- | ---: | --- |
| mcq | 218 | 30–40 |
| sata | 24 | 2–8 |
| select-n | 12 | 2–8 |
| matching | 7 | 1–4 |
| provider-order | 8 | 1–3 |
| ordering | 3 | 1–2 |

There are eight provider-order exhibits: three SATA and five Select N. Four main-bank questions display original-source insulin-table crops. No external or generated images. Select N uses counts 2, 3, and 4.

## Source decisions

- All 15 supplied PDFs are available from the configured Exam 4 reference path on pwa-redesign. The 14 prior PDFs are byte-verified Git blob reuses from main’s Exam 5 source directory; the newly supplied Pharm Exams.pdf is staged with them. Production references are not changed.
- The in-class handout says semaglutide increases insulin resistance; the lecture slide and transcript describe glucose-dependent insulin release, reduced appetite, and slowed gastric emptying. Questions use the lecture mechanism.
- Pharm Exams.pdf labels intermediate NPH as IV. The lecture identifies regular insulin as routine IV insulin. Items use the lecture distinction.
- The lecture labels PTU contraindicated in pregnancy, which is not used as a tested fact. Radioiodine pregnancy avoidance remains tested.
- The new notes say sildenafil has a severe-hypertension restriction, while the lecture emphasizes nitrate-induced severe hypotension. Tested sildenafil contraindication questions use the consistent nitrate warning.
- Alendronate is noted as covered in a case study in the outline. Case Study 3 includes alendronate administration and adverse-effect teaching. Its standard/custom items use only the added notes.
- No individualized dosing or radiation restriction intervals were invented. The treatment team provides those plans.

## Automated checks

- 100 independently randomized standard draws: exactly 50 unique IDs, exact class/prototype quotas, all six format groups present, and distinct draws.
- 287 unique question IDs and stems, valid keys, full per-option/pair rationales, correct and incorrect grading for each format.
- Custom lower and upper bounds 1 and 272, all prototype counts, and rejection of 0, negative, fractional, and excessive counts.
- 30 case launches: five ordered stages, immediate feedback, scoring, and five-question review.
- Every primary reference locator is within its PDF page count. Four original chart crops inspected.
- Stored MC correct positions are distributed across all four positions; displayed options shuffle independently. Option length and selection count patterns reviewed.

## Interface and deployment

Live verification on Render passed: launch from the hub, a 50-question standard draw, custom pool count 272 and invalid-zero rejection, a complete 40-question custom insulin attempt covering all requested response interactions, all three complete five-question cases, immediate feedback, Select N selection caps, scoring, and retained answers/rationales. Review retained two provider exhibits and four rendered original-source chart canvases. The newly supplied Pharm Exams.pdf opened at page 2 of 4 in the reference viewer. Keyboard launch and radio submission were tested. The live bank and case JSON matched the validated files byte for byte, and all 15 reference PDFs returned valid PDF bytes.

A physical phone or a resized mobile viewport was not available for the final browser check; mobile chart behavior is implemented as a keyboard-focusable horizontal scroller, but phone interaction remains unverified. Page refresh resets an active attempt, as disclosed in setup. Existing scoring is preserved: exact-set SATA and Select N, exact-sequence ordering, all-pairs matching, one point per correctly answered item. Attempts remain in memory and reset after page refresh; this is stated in setup.
