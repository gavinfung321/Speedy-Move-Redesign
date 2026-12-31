# Junk Removal sub-service implementation plan

## Scope and order

Work locally on one English and Traditional Chinese pair at a time. This plan adapts the [Furniture sub-service plan](furniture-sub-services-implementation-plan.md). Keep the [Junk Removal parent plan](junk-removal-implementation-plan.md) and the furniture team's progress log separate. This document records planning only. No page work, publication or IndexNow submission is approved by it.

The six direct services come from [the English item cards](../content/sections/junk-items.html) and [their Chinese counterparts](../content/sections/junk-items-zh.html). The three related pairs come from the renovation and fitness groups in [collection categories](../components/collection-categories.tsx). They do not require extra parent cards. Start with Treadmill Removal based on the owner's experience of frequent enquiries. The remaining order is proposed, independent of menu order.

Body numbers refer to HTML files in [content/bodies](../content/bodies/). Recheck [language pairs](../content/language-pairs.json) and the [body index](../content/body-index.json) before each pair.

| Order and service | Relationship | English route and body | Traditional Chinese route and body | Local status |
| --- | --- | --- | --- | --- |
| 1. Treadmill removal | Related | /treadmill-removal/ 8669 | /zh/棄置跑步機/ 10730 | Implemented locally. Pair checks passed. Unpublished |
| 2. Renovation waste disposal | Direct | /renovation-waste-disposal/ 8615 | /zh/清理裝修廢料/ 10707 | Published and verified |
| 3. Exercise equipment removal | Direct | /exercise-equipment-removal/ 8627 | /zh/棄置健身器材/ 10735 | Next priority due to customer demand. HK GSC 1 Oct–29 Dec 2026, mobile clicks/impressions EN 0/7, ZH 27/194. Preserve 健身器材回收 and 上門回收健身器材. |
| 4. Glass removal | Related | /glass-removal/ 8679 | /zh/棄置玻璃/ 10712 | Pending |
| 5. Scrap metal disposal | Direct | /scrap-metal-disposal/ 8684 | /zh/棄置廢金屬/ 10714 | Pending |
| 6. Household rubbish removal | Direct | /trash-removal/ 8508 | /zh/家居垃圾處理/ 10677 | Pending |
| 7. Carpet removal | Direct | /carpet-removal/ 8621 | /zh/棄置地毯/ 10665 | Pending |
| 8. Garden waste removal | Direct | /yard-waste-removal/ 8696 | /zh/清理園藝廢物/ 10672 | Pending |
| 9. Bicycle removal | Related | /bicycle-removal/ 8664 | /zh/棄置單車/ 10727 | Pending |

## Design reference

Use the latest local [English Sofa Removal body](../content/bodies/8395.html), [Traditional Chinese body](../content/bodies/10683.html) and [responsive styles](../app/globals.css) including the rules scoped to `.sofa-types`. Compare rendered pages in the matching language. Reuse the layout and interaction patterns. Each target service supplies its own facts, images, reviews, prices, links and SEO settings.

1. **Hero** — Retain the H1, relevant service photo, Google rating source, WhatsApp quote and pricing actions. State what can be collected and any restriction that determines eligibility. Omit extra promotional strips and logo carousels.
2. **Collection** — Use three steps covering enquiry, quotation and collection. Ask once for the information needed to quote, such as photos, quantity, district, access and preferred date. Keep timing conditions and distinguish arrival from completion. Below 800px show steps before the photo. No separate checklist or step link.
3. **Fees** — Show the verified minimum or quotation basis, units and essential conditions. Use orange bullets for inclusions and a compact disclosure for additional charges and exceptions. Check the service's own treatment of labour, loading, dismantling, stairs, transport and disposal. Never assume the sofa minimum applies. Retain pricing and WhatsApp actions. Use 查看服務收費 linking to /zh/收費/ in Chinese.
4. **Reviews** — Keep selected Google reviews directly after fees. Preserve the original source, wording and attribution. Do not imply that a general review documents this service.
5. **What we collect** — Where four useful examples and suitable photos exist, use four non-linked photo cards with short labels. Use two columns below 768px and four from 768px. Follow with a centred paragraph up to 800px wide and a relevant link to /junk-removal/ or /zh/清理垃圾/. Retain useful destinations elsewhere when replacing linked cards. Use a concise list if photos or distinct examples are missing.
6. **Service details** — Use descriptive headings in English title case and natural Hong Kong Chinese. Give each section one job, such as explaining preparation, eligible materials or difficult access. Use a short introduction, typically three orange bullets and a compact native disclosure for secondary details. Keep exclusions, safety conditions and charge triggers visible. From 800px alternate vertically centred photos left then right. Below 800px put the photo first.
7. **After collection** — Explain the verified outcomes for these items and who decides acceptance. Use existing cream cards with deep orange outline icons where three distinct outcomes apply. Below 800px use compact stacked rows with icons on the left, including 768–799px. From 800px use three columns with centred icons above text and 1rem inline padding through 1023px. Never promise reuse, recycling, payment or a particular disposal destination.
8. **Alternatives** — Where useful, group genuine self-drop-off, reuse or other collection options in one compact disclosure with short orange bullets. Preserve relevant localised guides and location links. Verify current eligibility and official guidance before publication. Distinguish paid transport from free schemes and resale.
9. **FAQs and contact** — Follow disposal alternatives with four to six distinct customer questions, then the shared contact actions, details and map. Keep useful answers even when merging repeated material. Preserve incoming anchors and make their destinations visible.

For all nine sub-service pairs, include service coverage and access requirements in the pricing accordion as each pair is updated. Omit the separate skyline banner. Link the 18 districts to /locations/ or /zh/服務地區/ and preserve outlying island terms, village and estate details, remote access requirements and the nearest road a truck can reach. Verify any service-specific restrictions. Keep the parent Junk Removal banner.

Use established fonts, colours, spacing, hover feedback without underlines, keyboard focus and reduced-motion behaviour. Centre content within 1,088px with at least 16px side margins and retain narrower shared blocks. Aim for 40px mobile and 64px desktop section gaps. Keep disclosure controls at least 44px tall. Avoid forced line breaks and repetitive keyword links.

## Service details to verify

Treat these as review questions. Confirm against the existing pair, business evidence and owner decisions before making claims.

| Service | Scope and evidence to check |
| --- | --- |
| Renovation waste | Loose versus bagged debris, quantity and weight, loading access, separated materials, excluded waste and fees. Distinguish already removed flooring from installed flooring requiring demolition. |
| Glass | Intact versus broken glass, clean-up limits, mirrors, fixed doors and shower screens. Confirm removal requirements and exclusions before describing handling. |
| Scrap metal | Iron, steel and mixed loads, heavy pieces, dismantling, commercial collection, drop-off options and the difference between paid removal and selling metal. |
| Household rubbish | Bags, boxes and mixed items, accepted contents, prohibited materials, access and public drop-off options. Keep broad whole-flat clearance on the parent. |
| Carpet | Loose rugs, fitted carpet and office tiles, area or quantity, lifting, underlay, adhesive and floor-work exclusions. Verify reuse conditions. |
| Garden waste | Cut branches, bagged leaves, plants, pots, soil, seasonal trees and storm debris. Verify limits on cutting, tree work and access. |
| Exercise equipment | Home and commercial gym equipment, exercise bikes, weights, dismantling, stairs and lift constraints. Direct treadmill and ordinary bicycle enquiries to the appropriate pages. |
| Treadmill | Model, weight, folded dimensions, doorway and lift clearance, stairs and dismantling limits. Verify what the customer must prepare. |
| Bicycle | Ordinary bicycles, adult tricycles, damaged bikes, multiple collections, ownership and access. Check battery-related exclusions and distinguish exercise bikes. |

## Workflow for each pair

1. **Baseline** — Record the intended paid enquiry, dates and Hong Kong mobile GSC queries and landing pages for both languages. Separate preliminary data, note gaps and preserve successful answers. Capture current metadata, headings, structured data, links and visible terms before editing.
2. **Content review** — Compare local and live pages with relevant organic competitors. Map each existing fact, link and anchor to keep, simplify, merge, relocate or remove, recording destinations and reasons. Resolve uncertain business terms before drafting. Record missing evidence or photos.
3. **Bilingual implementation** — Once requested, work locally in both languages. Preserve URLs, titles, H1s, canonicals, alternates, schema, reviews, WhatsApp messages, prices, timing and exclusions unless separately approved. Check shared sections before duplicating content. Recheck concurrent edits before touching shared files. Reuse existing styles first. Scope any required service CSS to a unique service wrapper with a literal marker in both bodies. Leave furniture rules and unrelated shared styles untouched.
4. **Rendered review** — Compare both pages from hero to footer against the matching local Sofa Removal reference without screenshots. Check widths of 320, 360, 375, 390, 430, 431, 438, 767, 768, 799, 800, 801, 900, 1023, 1024, 1116 and 1440px. Check computed typography, contrast, wrapping, overflow, crops, alignment, reading order, hover, keyboard focus, touch targets and open and closed disclosures.
5. **Verification** — Verify localised links, anchors, pricing, WhatsApp, reviews, metadata, schema and equivalent policies. Follow [project instructions](../AGENTS.md). Check both target routes directly and run the applicable focused checker. Use `npm run check:consistency -- --junk` for Junk Removal and `npm run check:consistency -- --process-audit` for paired disposal checks. Record which routes were actually covered. Keep automated results separate from editorial review.
6. **Record and release** — Update this plan after each pair. Record open issues before sign-off. Keep local completion, publication and IndexNow separate. Follow all guarded release requirements and recheck scope against concurrent work. Publication and IndexNow each require separate approval.

### Per-pair review log

For each pair add a dated entry with the intended enquiry, GSC period, content decisions, evidence, changed files, checks run, editorial findings, unresolved items and release status.

#### Treadmill Removal / 棄置跑步機服務 — 31 December 2026

- Aim for paid treadmill and walking pad collections, including combined gym equipment enquiries. Hong Kong mobile Web GSC, final 1 October–28 December 2026. English had 0 clicks from 3 impressions (including treadmill pickup). Chinese had 41 from 164. 跑步機回收, 回收跑步機 and 跑步機回收價格 contributed 17, 14 and 4 clicks respectively. Keep both landing pages and distinguish paid collection from resale.
- Owner approved the short hero, three steps, HK$980 minimum and four inclusions, conditional dismantling, commercial assessment, recycling cards, areas and five refined FAQs. Keep free collection, purchase and resale deductions explicitly excluded. Faults moved to the type cards and supporting text. Incline and door clearances moved to dismantling. Rehabilitation and contamination terms stay visible. Relocation with feasible reassembly and no standalone dismantling stays in the FAQ.
- Removed the standalone checklist and related guides by agreement. The former anchors now reach the steps and disposal alternatives. Donation and facility links moved to alternatives. The pricing button replaces the cost guide, and the generic blog index link was dropped. Reused the gym image from the checklist. Four generated product illustrations are examples only. Review their appearance before release.
- Changed bodies 8669 and 10730, treadmill layout and rating selection in app/[...slug]/page.tsx, scoped app/globals.css rules, four public/treadmill-removal WebPs and treadmill expectations in scripts/check-consistency.cjs. No Sofa edits. Both H1s, SEO metadata, language links, schema and review text matched the local baseline. The pre-edit preservation command was missed. Clean original bodies recovered from Git and production copies saved after editing under ~/.speedy-move/backups/treadmill-2026-12-31-1798691559275.
- DOM checks passed at all 17 widths in both languages against the local Sofa reference. Checked grid changes, overflow, text styles, image loading, focus, hover, pricing jump, nine disclosures and eight local destinations per language. At 390px the price heading moved from 1,403 to 1,309px in English and 1,292 to 1,198px in Chinese. The new service sections increased total height to 7,647 and 6,761px respectively. The shortcut lands about 96px below the top.
- Recreation audit passed all eight pages. Process and preservation audits flagged 51 and 55 failures respectively outside this pair. Parent Junk audit flagged 234 failures including missing Furniture comparisons. Offline release tests stopped at the unapproved shared checker fingerprint. Review the concurrent checker changes and new assets separately under the release safeguards. No locks changed, staging, publication or IndexNow submission.

#### Treadmill coverage revision — 31 December 2026

Removed both skyline sections and moved the linked 18-district coverage, outlying islands and vehicle access guidance into the pricing disclosures in bodies 8669 and 10730. Walk-up FAQs remain unchanged. Updated treadmill checks in scripts/check-consistency.cjs. Both accordions opened and closed by keyboard at all 17 widths. Both Locations links reached the correct language. At 390px the closed pages measured 7,130px in English and 6,320px in Chinese. Recreation passed all eight pages. Process and preservation reported 51 and 55 failures elsewhere, with none on this pair. Local only.

#### Treadmill dismantling and recycling copy — 31 December 2026

Updated both dismantling introductions to cover heavy machines and narrow doors. Removed the repeated recycling introduction and shortened the three cards and alternatives accordion. Retained all icons, conditional wording and localised links. Updated only the two pages’ copy and disclosure fingerprints. Both languages passed 17 widths with the accordion open and closed. All four links and the collection-points anchor passed. Recreation passed all eight pages. Preservation and process audits still reported 55 and 51 failures outside this pair. Release preflight remains blocked by the unapproved checker fingerprint. Local only.

#### Treadmill quote and wording refinements — 31 December 2026

Updated the bilingual pricing summary, Chinese dismantling introduction and English facility link in 8669 and 10730. ImportedBody and HomepageContact now supply the localised treadmill draft for the hero, pricing and contact actions on these two routes. General WhatsApp links remain unchanged. Verified all six drafts without sending, checked both disclosures at 17 widths and confirmed no treadmill drafts on the bilingual home, sofa, furniture and junk pages. Updated treadmill assertions and reviewed fingerprints in scripts/check-consistency.cjs. Recreation passed. Preservation and process reported 55 and 51 failures outside this pair. Offline release preflight requires review of the changed checker. No publication or IndexNow.

#### Treadmill weight clarification — 31 December 2026

The dismantling introductions in 8669 and 10730 now say some home models exceed 100 kg, supported by the [Life Fitness T3 unit weight](https://shop.lifefitness.com/products/t3-treadmill). Both units stayed together at all 17 widths. Restored the previously reviewed treadmill draft and pricing checks and updated the two copy fingerprints. Recreation passed. Preservation and process still flagged 55 and 51 failures elsewhere. Release preflight requires checker review. Local only.

#### Treadmill release readiness — 31 December 2026

Reviewed the checker against candidate-cyOBj6. Its recorded fingerprint matched. Verified the four illustrations and added their asset records and the manifest fingerprint locally. All 73 offline tests and eight recreation pages passed. Both local pages passed at 390, 429 and 1440px with pricing open and closed. An isolated review copy with only the treadmill template and CSS edits, bodies, illustrations and checks passed the 1,216-file inventory and order recovery checks. Automatic focused scope returned null. The shared template and new assets require explicit sitewide review approval. Re-isolate against the then-current verified base before release, excluding unrelated workspace edits. No upload, publication or IndexNow.

#### Focused local release check — 31 December 2026

Supersedes the sitewide review finding above for the exact reviewed transition from dpl_Eqgemxb3URfJ6KnReH2h28fTVv5b only. Recheck current.json before any authorised release. Select app/[...slug]/page.tsx, app/globals.css, components/homepage-contact.tsx, components/imported-body.tsx, content/bodies/8669.html and content/bodies/10730.html. The guard isolates the treadmill layout, verifies the complete runtime diff including the asset inventory and derives both routes from the catalogue. Any base or package drift needs fresh review.

Local preparation passed all 75 offline tests and 1,216 asset checks. Repeat preparation took 3.155 seconds. Nine deliberate mutations lost focused eligibility. A disposable copy passed 390px and 1440px checks in both languages with the existing review environment. The shared workspace asset check separately flagged furniture-disposal/wardrobes.webp. It was excluded from the isolated package. No upload, publication or IndexNow.

#### Visible treadmill alternatives — 31 December 2026

Replaced both alternatives disclosures with H3 headings and visible lists, retaining the anchor, wording and links. Checked both languages at 320, 390, 429, 768 and 1440px. Updated disclosure checks and the exact reviewed release fingerprint. All eight recreation pages passed. Guarded local preparation took 5.513 seconds, confirmed 75 tests and 1,216 assets, and selected only the treadmill pair. The separate wardrobe image remains outside this package. No upload or publication.

#### Treadmill publication — 31 December 2026

Published both languages in dpl_9DK2tLwRi8wJf8sfvwSmeTmbkqBM. The first review stopped before promotion. Added checks for the three localised information panels and five FAQs and staged a fresh isolated build. Focused review and production checks passed, including both language switches and Search Console ownership and access. Successful session took 45.5 seconds automated plus 7.0 seconds approval wait. IndexNow not submitted.

#### Renovation waste disposal — 31 December 2026

Paid enquiries for separately quoted loose or bagged debris, including small jobs, independent bookings and phased commercial collections. Final Hong Kong mobile GSC, 1 October–29 December 2026 vs 3 July–30 September. English 0 clicks from 48 impressions vs 1 from 33, Chinese 9 from 207 vs 4 from 296. Chinese landing page earned six clicks for 裝修廢料處理 and one for 裝修廢料棄置. English construction waste disposal near me received five impressions.

Updated 8615 and 10707, item layout in app/[...slug]/page.tsx, scoped styles in app/globals.css and bilingual checks in scripts/check-consistency.cjs. The new collection-photos/renovation-examples.webp contains generated illustrations. Keep existing reviews and metadata. Moved coverage and booking conditions into fees, linked guides in context and retained old anchors. Hazardous exclusions are visible. Both languages passed 17 widths with panels open and closed, card crop checks, links and FAQ checks. Metadata and structured data matched live.

Parent Junk audit reported 237 failures, preservation 76 and process 72 across the wider workspace. None identified these two routes. Before release review the illustration, tool and asset inventory changes and recheck release scope against concurrent edits. No staging, publication or IndexNow.

#### Renovation waste focused release rehearsal — 31 December 2026

Verified locally against dpl_XaCdBPpkcTx7oohVs5mfS38Rvf35. Select app/[...slug]/page.tsx, app/globals.css, content/bodies/8615.html and content/bodies/10707.html. The exact reviewed transition isolates the layout, preserves the live accordion work and excludes the unrelated residential photo. Recheck the current source and tools before release. Automatic scope returned the two renovation routes only. A disposable local copy passed affected UI, language switch, heading and ten FAQ checks. Eight deliberate mutations were rejected. With concurrent tooling updates, fresh preparation passed in 2.34 seconds with 83 offline tests and identical runtime files. No upload, publication or IndexNow.

#### Compact renovation material cards — 31 December 2026

Both languages use six cream cards with 16:9 photos, 16px text padding and left-aligned copy. The scoped CSS keeps two columns below 768px and three above. Checked crop boundaries, wrapping and row heights at 17 widths. Only the stylesheet changed in the runtime package. Updated the reviewed fingerprint. After a concurrent tooling change interrupted one run, fresh preparation passed in 2.961 seconds with 86 offline tests and only the two renovation routes selected. Local only.

#### Renovation waste final refinements — 31 December 2026

Shortened both introductions and first steps, changed only the two English FAQ questions and added prefilled messages on the hero, pricing and contact buttons. Include components/imported-body.tsx alongside app/[...slug]/page.tsx, app/globals.css and bodies 8615 and 10707. Build the layout from the verified baseline to exclude pending Table Removal edits. The two-route preparation, 86 offline tests, isolated UI and language switches, six draft links and 17-width checks passed. Repeated preparation after concurrent checker updates confirmed identical runtime files. Wider audits reported 237 parent Junk, 92 preservation and 88 process failures with none attributed to these routes. Recheck tools and baseline before any publication. Local only.

#### Renovation hero and pricing wording

Removed separate quotation wording from both heroes. Changed only the Chinese pricing introduction to 另行報價. The furniture FAQ remains unchanged. Checked both languages at 17 widths. Rebased the isolated package on dpl_DuJCpJ3ChVy2mqxW1aFHqatLDyHK and verified the same five selected files as above. All 86 offline tests passed. Local preparation took 3.965 seconds and selected only the two renovation pages. No upload or publication.

#### Pricing accordion hit area

Removed banner padding and decoration on the inline service areas anchor within the renovation pricing panel. Both languages passed 120 touch and mouse actions in total across ten widths, plus Enter and Space checks. Verified the localised Locations links. Only scoped CSS changed in the runtime package. All 86 offline tests passed and preparation selected only the renovation pair in 3.413 seconds. Local only.

#### Renovation waste publication

Both routes published and verified in dpl_eQTvSqaY7QhmJ5PdoF2RnahSvMK7. A concurrent appliance checker update stopped the first attempt before promotion. Fresh session took 51.78 seconds automated and 4.00 seconds approval wait. Live pricing panel passed 120 pointer interactions plus keyboard checks. Search Console ownership file and account access verified. No IndexNow submission.

## Deferred work

Keep new pages for fish tanks, safes, packaging materials, offices and warehouses in the [parent backlog](junk-removal-implementation-plan.md). Wine fridge removal belongs with appliances. Keep household clearance on the parent and review plants within garden waste before considering another route. Parent card changes, new URLs and other service families are outside this pass. Do not link to unfinished destinations.
