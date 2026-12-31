# Junk Removal sub-service implementation plan

## Scope and order

Work locally on one English and Traditional Chinese pair at a time. This plan adapts the [Furniture sub-service plan](furniture-sub-services-implementation-plan.md). Keep the [Junk Removal parent plan](junk-removal-implementation-plan.md) and the furniture team's progress log separate. This document records planning only. No page work, publication or IndexNow submission is approved by it.

The six direct services come from [the English item cards](../content/sections/junk-items.html) and [their Chinese counterparts](../content/sections/junk-items-zh.html). The three related pairs come from the renovation and fitness groups in [collection categories](../components/collection-categories.tsx). They do not require extra parent cards. Start with Treadmill Removal based on the owner's experience of frequent enquiries. The remaining order is proposed, independent of menu order.

Body numbers refer to HTML files in [content/bodies](../content/bodies/). Recheck [language pairs](../content/language-pairs.json) and the [body index](../content/body-index.json) before each pair.

| Order and service | Relationship | English route and body | Traditional Chinese route and body | Local status |
| --- | --- | --- | --- | --- |
| 1. Treadmill removal | Related | /treadmill-removal/ 8669 | /zh/棄置跑步機/ 10730 | Implemented locally. Pair checks passed. Unpublished |
| 2. Renovation waste disposal | Direct | /renovation-waste-disposal/ 8615 | /zh/清理裝修廢料/ 10707 | Published and verified |
| 3. Exercise equipment removal | Direct | /exercise-equipment-removal/ 8627 | /zh/棄置健身器材/ 10735 | Live on production alias `dpl_AXb9aGHMG2d6msaKooppfM2as9zh`. Guarded live verify failed on a stale Chinese page, so `current.json` still records the fridge release. |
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

#### Exercise Equipment Removal / 棄置健身器材服務 — 1 January 2027

- Aim for paid collection of home and commercial gym equipment. Hong Kong mobile GSC, 1 October–29 December 2026: English 0 clicks from 7 impressions, Chinese 27 from 194. Keep both URLs, H1s, SEO titles and descriptions. Chinese hero stays 上門清走, not buy-back.
- Owner approved the short hero, three steps, HK$980 minimum and four inclusions, four type cards, dismantling, commercial walkthrough, moving, recycling cards, visible alternatives and four FAQs. Coverage sits in the pricing accordion. Standalone areas, checklist, guides and junk catalogue were removed after facts and links moved. Treadmill, bicycle, pool table, moving, donation and facility links remain. Dismantling copy keeps floor bolts / 固定螺栓.
- Changed bodies 8627 and 10735, item layout in app/[...slug]/page.tsx, scoped `.exercise-types` rules in app/globals.css, recreation checks in scripts/check-consistency.cjs and fingerprints in scripts/disposal-category-changes.json. Metadata in pages.json was not edited. Reviews stayed Wingsea, Brenda Ho and Ching-tsz Yu. Pre-edit originals saved under ~/.speedy-move/backups/exercise-equipment-2027-01-01.
- Both local routes returned 200 with locked titles, H1s, canonicals and 1200×630 social image. Recreation audit passed this pair. Process reported 112 failures and preservation 103, none named these routes. Unique disposal FAQ titles on localhost are 382 against the checker’s 368, with concurrent FAQ edits elsewhere. DOM checks at 17 widths found no overflow. Cards are two columns below 768px. Pricing jump is 96px. Accordion and FAQs open by keyboard. Language switches resolve both ways. English H1 and Gym Equipment Dismantling wrap at narrow widths without changing approved wording. Local only. No staging, publication or IndexNow.

#### Exercise equipment Search Console and competitor review — 1 January 2027

Read-only review of the current local pair against production and Hong Kong competitors. No copy changed.

Search Console, Hong Kong Web, inclusive Pacific dates, final data through 29 December 2026. Both live URLs were submitted and indexed, with matching Google canonicals. English last crawl 19 December 2026; Chinese last crawl 22 December 2026.

| Page | 3 Jul–30 Sep 2026, all devices | 1 Oct–29 Dec 2026, all devices | 1 Oct–29 Dec, mobile |
| --- | --- | --- | --- |
| English | 1 click / 8,532 impressions / pos. 7.85 | 0 / 11 / 2.09 | 0 / 7 / 1.71 |
| Chinese | 47 / 2,413 / 10.82 | 39 / 1,438 / 4.41 | 27 / 194 / 4.18 |

Chinese mobile queries, 1 October–29 December: 健身器材回收 8/41 pos. 1.71; 上門回收健身器材 6/40 pos. 2.42; 健身器材回收價格 3/12 pos. 2.33; 啞鈴回收 2/14 pos. 1.43. English queries in the same period are sparse and include how to dispose of gym equipment, unwanted gym equipment and treadmill pickup. The earlier English impression spike came from donation queries that produced no clicks.

Competitor pages read on 1 January 2027:

- [Moving Master gym clearance](https://movingmaster.com.hk/info/gym-clearance-disposal): gym closure, Smith Machine, mats and mirrors, buy-back of working machines, three FAQs.
- [Moving Master gym moving](https://movingmaster.com.hk/info/gym-equipment-moving): separate relocation page with dismantling, floor protection and reassembly.
- [Moving Master treadmill disposal](https://movingmaster.com.hk/info/treadmill-disposal): treadmill-specific collection and a published range.
- [信達回收](https://www.hkshunda.com/): 上門收取 of treadmills and bikes as a recycling buyer.
- [威尼斯環保](https://www.vncrecycle.com/article/fitness-equipment-recycling-disposal): institutional heavy-equipment destruction and certificates.
- [興記清拆](https://www.tenderproject.com.hk/content/健身室打拆還原-清走大型器材-興記打拆經驗非常豐富！免費上門報價！店舖清拆還原交吉-商舖還原工程-清拆工程公司-店舖還原-還原裝修): gym reinstatement and demolition, outside this service.
- [Junk Removal HK](https://junkremoval.hk/zh-hk/services/specialist-disposal/): gym items listed on a general disposal page.
- [Bye Bye Junk](https://www.byebyejunk.hk/): treadmill and exercise equipment named on the homepage only.
- [Protato Health](https://protatohealth.com/en-mo/pages/健身器材棄置): install, move or dispose, with donation matching.
- [FDC Trade-in](https://www.fdcshop.com.hk/Trade-in): the URL now shows a product catalogue, not a current trade-in offer.
- [24 Fitness Solution](https://www.24fitnesssolution.com/recycling-and-reuse): refurbish and resale of used gym equipment, not paid disposal.
- [上善服務](https://sshks.com/furniture-disposal): furniture disposal; gym items need a photo quote.

Live production on 1 January 2027 is an intermediate Next.js version, not the old donation-led WordPress copy. Both live pages keep locked titles and H1s, a short hero, four booking steps, visible HK$980, list-style type groups, a dismantling note, commercial gym FAQ, standalone 18-district areas and five FAQs. Some Google snippets still quote the older donation wording, which matches the December crawls. The unpublished local pair keeps that scope, then adds three steps, four type cards, recycling cards, walk-up and no-buy-back FAQs, and moves coverage into the pricing accordion.

The local pages already answer paid collection, HK$980, no buy-back, dismantling with collection, commercial gym clearance, moving, walk-up access and 18-district coverage. Keep the Chinese SEO title’s 回收 wording because those queries convert, and keep the hero on 上門清走. Do not copy competitor buy-back, insurance slogans or demolition claims. Production FAQs on commercial gym clearance, bolted equipment and multi-gym dismantling now live in the local sections; keep those facts visible. Unconfirmed extras such as Smith Machine dismantling or mirror and rubber-floor removal stay off the page until the owner confirms them. Treadmill queries that land here should keep the treadmill link. Open items: no copy change proposed from this review; publication and IndexNow remain separate.

#### Exercise equipment pricing line — 1 January 2027

The owner noted that 只清走一件亦適用。 was shorter than the matching Sofa and Treadmill lines. Both languages now keep the HK$980 minimum and add the combined-collection point. Chinese: 只清走一件也有最低收費。如有跑步機或其他傢俬需要清走，一併處理通常較划算。 English: The minimum applies even for one item. Collecting a treadmill or other furniture at the same time is usually more economical. Updated the two copy fingerprints. Recreation no longer flags this pair. Pool table preservation differences remain outside this change. Local only.

#### Exercise equipment competitor follow-up — 1 January 2027

Owner approved four local changes in both languages. Hero crop now uses the existing `--photo-position: 30% 33%` under the `.exercise-types` wrapper so the worker and bike stay in frame. Types support restored live item names: cross trainers, stair steppers, ski machines, rowing machines, racks, kettlebells, barbells, mats, punch bags and resistance bands, with the treadmill and bicycle links kept. Commercial clearance now states that gyms, clubhouses and other commercial sites can be cleared after assessment, then asks for the walkthrough. Quote factors sit beside the HK$980 line: size, weight, truck space, access and dismantling. No Smith Machine, mirrors, rubber floors, buy-back, certificates or competitor price range. Updated the two copy fingerprints in `scripts/check-consistency.cjs` and `scripts/disposal-category-changes.json`. Recreation reported 10 pool-table failures only. Computed hero position is 30% 33% at 320–1440px; treadmill remains 50% 50%. Changed lines wrap without overflow or isolated Chinese characters at 320, 360, 375, 390 and 430px. Pool-table links stay on one line. Titles, H1s and canonicals unchanged. Local only. No staging, publication or IndexNow.

#### Exercise equipment live wording restore — 1 January 2027

Owner asked to retain live ranking copy after reporting 棄置健身器材 at number 1. Restored five live items on the local pair. Dismantling keeps “leave in place”, then the live multi-gym, plates, sections, wall or floor bolts and separate structural-work sentences. Restored the three live FAQs on commercial gym clearance, bolted equipment and multi-gym removal, and kept the walk-up and no-buy-back questions, for seven FAQs. Types line adds pads and tubing / 護墊及拉力管. Chinese coverage line restores 回收及棄置 and keeps 包括離島. Chinese fees line uses 所佔車廂空間. English fees line matches the live “based on size, weight, truck space, access and dismantling needs” wording, then keeps the combined-collection sentence. Quote-checklist extras from live were not restored in this pass. Updated copy, answers and links fingerprints, and the exercise FAQ count. Recreation reported 10 pool-table failures only. Local only. No staging, publication or IndexNow.

#### Exercise equipment live price sentence — 1 January 2027

Restored the live first pricing sentences so HK$980 stays in the paragraph, not only the heading. English: Our minimum charge is HK$980, even for one item. Chinese: 最低收費為 HK$980，只清走一件亦適用。 Quote factors and the combined-collection sentence remain. Updated the two copy fingerprints. Recreation reported 10 pool-table failures only. Local only. No staging, publication or IndexNow.

#### Exercise equipment price heading removal — 1 January 2027

Removed the duplicate H3 price headings `From HK$980 per collection` and `每次清運 HK$980 起`. The restored live sentences already state the minimum. Fees now follow the live pattern: H2, then the HK$980 paragraph. Updated the two copy fingerprints. Local only. No staging, publication or IndexNow.

#### Exercise equipment shorter pricing lines — 1 January 2027

Owner approved shorter pricing paragraphs in both languages. Chinese: 最低收費為 HK$980，只清走一件亦適用。報價按大小、重量、所佔車廂空間、搬運通道及拆卸需要而定。跑步機或傢俬一併清走通常較划算。 English: Our minimum charge is HK$980, even for one item. Quotes depend on size, weight, truck space, access and dismantling. Collecting a treadmill or furniture together is usually more economical. The accordion still keeps the longer whole-collection quote sentence. Updated the two copy fingerprints. Sofa, treadmill and other item pages keep the H3 `每次清運 HK$980 起` / `From HK$980 per collection` pattern because their paragraphs do not repeat HK$980. Local only. No staging, publication or IndexNow.

#### Exercise equipment sofa fee format — 1 January 2027

Owner asked to follow the Sofa Removal fee format for consistency. Both languages now use the sofa H3 plus a short supporting line. English: `From HK$980 per collection` / `The minimum applies even for one item. Collecting a treadmill or furniture together is usually more economical.` Chinese: `每次清運 HK$980 起` / `只清走一件也有最低收費。跑步機或傢俬一併清走通常較划算。` Quote factors stay in the pricing accordion. Sofa, treadmill and other item pages were left unchanged. Updated the two copy fingerprints. Local only. No staging, publication or IndexNow.

#### Exercise equipment moving section removed — 1 January 2027

Owner confirmed this pair dismantles and disposes only, and moving should not sit on the disposal pages. Removed `Exercise Equipment Moving` / `健身器材搬運` and the moving-page links. The dismantling FAQ now says dismantling is part of collection only. Locked titles, H1s and descriptions were left unchanged, including the Chinese SEO title’s 搬運 wording. Treadmill pages were not changed. Updated copy, heading, answer, media and link fingerprints. Local only. No staging, publication or IndexNow.

#### Exercise equipment Chinese title and bolted FAQ wrap — 1 January 2027

Owner chose title option C and asked to fix the wrapping of `固定在牆身或地面的健身器材可以拆走嗎？`. Chinese SEO title is now `健身器材回收及棄置｜香港上門清走服務｜Speedy Move`. Description is `香港健身器材回收及棄置服務。單件器材或整間健身室均可安排清運，清運最低收費 HK$980。傳送器材及通道相片，免費查詢報價。` H1 stays `棄置健身器材服務`. English title and description are unchanged. The FAQ question wording is unchanged; the nowrap span no longer leaves `健身器材` on its own line. Recorded the Chinese metadata hash in `scripts/check-consistency.cjs` without changing the locked preservation inventory. Local only. No staging, publication or IndexNow.

#### Exercise equipment commercial clearance layout — 1 January 2027

Owner asked to shorten the commercial gym block and stop repeating photo instructions. Both languages now follow the Sofa and Treadmill commercial pattern: one scope line, three bullets, and a closed quote-details disclosure. Walkthrough, loading route, handover deadline and pool-table photos sit only in that disclosure. The commercial FAQ is a short yes plus assessment of equipment, access and handover. The pool-table link stays in the commercial section. Updated copy, answer and link fingerprints, and added the new disclosure to the exercise panel inventory. Recreation reported 10 pool-table failures only. Heading audit flagged office-demolition and pool-table pages only. Chinese wrap checks kept `安排清場`, `交場期限`, `桌球枱` and `通道相片` intact. Local only. No staging, publication or IndexNow.

#### Exercise equipment recycling card width — 1 January 2027

Owner asked for narrower recycling cards. From 800px the three `.furniture-routes` cards on this pair now sit in a centred 50rem row, matching `其他處理方法`. At 1440px each card is 245px wide, down from 341px. Mobile stacked cards are unchanged. Sofa and treadmill cards stay at the previous 1,088px row. No illustration labels were added. Local only. No staging, publication or IndexNow.

#### Exercise equipment type support grouping — 1 January 2027

Owner approved grouping the leftover type list. Both languages now name cardio, strength and accessory items in three short sentences, then put the treadmill and bicycle referrals on a second line. Every item name, the four type cards and both specialist links stay. Updated copy fingerprints in `scripts/disposal-category-changes.json` and `scripts/check-consistency.cjs`. Answers hashes are unchanged. Chinese wrap checks kept `滑雪機及划艇機`, `器材架`, `地墊`, `護墊`, `配件包括` and `拉力管` intact from 320px to 1440px. Recreation reported 10 pool-table failures only. Local only. No staging, publication or IndexNow.

#### Exercise equipment go-live — 1 January 2027

Owner asked to publish this pair. Isolated overlay kept washer, pool-table and office edits out. First staging failed review because `faqByBody` still expected five FAQs on bodies 8627 and 10735. Those IDs now sit in the seven-question inventory, and the full heading total is 871. Restaged `dpl_AXb9aGHMG2d6msaKooppfM2as9zh`. Review matched the independent plan: English copy, links, markup and media; Chinese those fields plus metadata. Vercel promoted that ID. The first live heading audit still saw the previous Chinese page with five FAQs, so recording stopped. `current.json` remains `dpl_Hr9erC9HSLbfQhrE8o3M8ECSWgiX`. A later read-only recheck found both live pages identical to the candidate, 14 FAQs, matching fingerprints, and a passing focused origin audit. Search Console ownership file returned 200. Search Console API access was unavailable (API disabled). IndexNow was not sent. Next guarded release must stop until the live alias and `current.json` are reconciled.

## Deferred work

Keep new pages for fish tanks, safes, packaging materials, offices and warehouses in the [parent backlog](junk-removal-implementation-plan.md). Wine fridge removal belongs with appliances. Keep household clearance on the parent and review plants within garden waste before considering another route. Parent card changes, new URLs and other service families are outside this pass. Do not link to unfinished destinations.
