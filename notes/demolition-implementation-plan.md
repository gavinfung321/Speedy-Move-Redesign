# Demolition implementation plan · Phase 15D-AI-5C

## Current priority

16M · Four pairs released, one locally updated and five awaiting review in this optimisation round. All ten pairs already exist. Prioritise qualified paid enquiries, especially public housing handovers and residential or rooftop jobs involving government correspondence. Finish existing pages before adding routes.

**Next — 16N.** Review the refined bilingual main pages before any isolated release. No deployment authorised.

## Page register and search intent

Use [language pairs](../content/language-pairs.json) for reciprocal routes. Keep existing URLs. Search terms below describe the intended customer journey, not approved title replacements. Phases 16–21 are the proposed sequence.

| Phase | English route | Traditional Chinese route | Status | Primary enquiry and page responsibility |
|---|---|---|---|---|
| 12 | /unauthorized-structure-demolition/ | /zh/清拆僭建物/ | Live | 僭建物清拆、天台屋清拆. Prioritise residential and rooftop removal, retain commercial scope and link to the bilingual 清拆令 guide for detailed procedures. Keep rooftop work here. |
| 13 | /public-housing-demolition/ | /zh/公屋清拆/ | Live | 公屋清拆、交吉還原. Use the estate checklist to distinguish clearance, partial work and full reinstatement. Explain inspection follow-up. |
| 14 | /demolition-prices/ | /zh/清拆價錢/ | Live | 清拆價錢、清拆工程價目表. Own detailed tables, units, exclusions and like-for-like estimates. Link to each specialist service. |
| 15 | /home-demolition/ | /zh/住宅清拆/ | Live | 住宅清拆、全屋清拆、裝修清拆、局部清拆. Help flat owners choose full or partial removal for renovation or handover. |
| 16 | /demolition-and-restoration/ | /zh/清拆服務/ | 16M local | 清拆工程、清拆公司、清拆還原. Route customers by property and job, including specialist work. Keep detailed rates on Pricing. |
| 17 | /office-demolition/ | /zh/辦公室清拆/ | Pending | 辦公室清拆、寫字樓還原. Separate furniture clearance from strip-out and landlord reinstatement. Confirm access and deadlines. |
| 18 | /shop-demolition/ | /zh/商舖清拆/ | Pending | 商舖清拆、地舖還原. Check shopfront, signage, retained fittings, trading hours and handover conditions. |
| 19 | /restaurant-demolition/ | /zh/餐廳清拆/ | Pending | 餐廳清拆、食肆還原. Separate kitchen equipment, ducts and grease traps from standard strip-out. |
| 20 | /demolition-projects/ | /zh/工程案例/ | Pending | 清拆工程案例. Help customers find a comparable project, inspect evidence and reach the relevant service. |
| 21 | /demolition-faq/ | /zh/清拆常見問題/ | Pending | 清拆常見問題. Answer genuine cross-service concerns and route customers to prices and specialist help. |

Reopen released pairs for a specific discrepancy, change in policy or performance finding. Monitor Google indexing, landing pages, mobile clicks, impressions, CTR and position across comparable complete periods. Keep deferred public housing guidance separate until demand warrants it.

## Design standard for all ten pairs · 15N

Use the rendered [Public Housing English](http://localhost:3000/public-housing-demolition/) and [公屋清拆](http://localhost:3000/zh/公屋清拆/) pages as the primary design reference in their respective languages. Compare at the same viewport, with identical disclosure states. Preserve each service’s own intent, approved prices, exclusions, evidence and enquiry prompts.

**Default specialist sequence** — Hero and trust indicators → compact sticky navigation → three-step process → pricing → reviews → photographic scope cards → projects or labelled examples → relevant handover guidance → compact credentials → FAQs → related services → contact. Include only applicable sections. Keep a direct hero pricing jump and quote action. Record deliberate differences and their customer benefit before sign-off.

| Phase | Application of the Public Housing reference |
|---|---|
| 12 | Keep urgent order guidance and rooftop work prominent. Match equivalent cards, credentials and actions when revisited. |
| 13 | Maintain the reference in both languages. Preserve estate checklists and inspection follow-up. Review reference changes before inheriting them elsewhere. |
| 14 | Lead with detailed pricing tables. Keep project estimates distinct from invoices. Use Public Housing for shared elements. |
| 15 | Compare process position, first-price reach, reviews, card crops, project carousel, credentials, related cards and contact. Preserve the residential quotation fields and metal gate photograph. |
| 16 | Lead with service selection, including public housing and unauthorised structures. Show pricing highlights and route to 14 for detailed rates. Consolidate quote and contact. |
| 17 | Apply the specialist sequence with landlord requirements, retained fixtures, access and reinstatement deadlines. |
| 18 | Match that sequence with shopfront, signage, trading hours and handover decisions. |
| 19 | Use the same components for kitchen equipment, extraction, grease traps and specialist arrangements. |
| 20 | Lead with documented projects and service links. Use comparable card and carousel behaviour. Keep illustrative examples distinct. |
| 21 | Lead with grouped questions and direct answers. Match accordion spacing, interaction and contact. Skip unrelated sales sections. |

Pricing supplies detailed table conventions only. Consult Furniture Disposal for a shared interaction only if Public Housing has no equivalent. Never copy estate-specific obligations to another service.

**Verification** — Run `npm run check:consistency -- --demolition-reference 15` with the relevant phase number (12–21). The check compares both local languages with their own reference at 390, 429, 768 and 1440px. Reserve `all` for explicit ten-pair reviews. No screenshots. REVIEW means inspect the named difference, record its cause and either correct it after approval or document an intentional exception. Null means unmeasured. Confirm manually before sign-off. Check keyboard, hover, carousel, WhatsApp, sticky jumps, image suitability and content accuracy separately. Keep existing focused checks and the scroll protocol below.

## Pricing and service decisions

Baseline from the [approved pricing body](../content/bodies/9068.html) at Phase 14P. Check both current Pricing pages before reusing figures. Resolve discrepancies with the owner before editing. Keep figures beside their units, conditions and exclusions. All amounts are HKD.

| Scope | Reference | Conditions |
|---|---|---|
| Full flat | 300 sq ft from $12,500 (3–5 working days), 500 from $24,000 (5–7), 800 from $35,000 (7–10) | Usable area. Agreed strip-out and waste removal. Existing finishes, access and scope affect cost and duration. |
| Public housing | 300 sq ft full strip-out from $12,500 | Estate checklist governs repairs and reinstatement. Quote partial work separately. The $980 furniture minimum applies only to furniture collection. |
| Unauthorised structures | Residential $30–40, rooftop $50–70 per sq ft | Structure footprint. Assess scaffolding, waterproofing and repairs separately. |
| Partial work | Kitchen and bathroom together from $12,000 including agreed tiles and pipes. Two-bedroom flat with living room from $14,500 excluding kitchen and bathroom | Retain main structure. Quote standalone fittings individually. |
| Larger projects only | Built-in wardrobes and kitchen cabinets $200–300 per linear foot, timber partitions $30–40 and false ceilings $25–50 per sq ft, timber floor with subfloor $800–1,400 per 100 sq ft (1井) | Includes ordinary construction waste haulage. Never extrapolate standalone prices. |
| Commercial | Office and factory $30–40 per sq ft, street shops and restaurants $40–50 | Daytime work with goods lift. Quote landlord reinstatement separately. Assess specialist equipment, ducts, grease traps and warehouse work individually. |

- Distinguish preliminary estimates from written quotations. Identify what stays, what goes, protection, disposal fees, separately assessed work and changes agreed before extra work. Preserve specialist qualifications, payment, insurance and warranty limits. Verify official requirements before publishing them.
- Speedy Move coordinates estimates and work. Identify the affiliated signing contractor as the holder of registration and insurance. Recheck documentary support before reusing MWC 80/2010 or HK$10 million third-party cover. Preserve employees’ compensation information. Avoid promises of government or landlord acceptance.
- For suspected asbestos, preserve the registered consultant assessment and registered contractor arrangements. Keep structural, electrical, gas and plumbing qualifications with the relevant work.
- WhatsApp for demolition enquiries — photos/video, area or plans, address, optional reinstatement instructions or government documents. Public housing uses photos/video, area, estate and service date. Keep privacy guidance near document sharing. Localise and test the decoded draft without sending.

## Repeatable checklist for each pair

Copy the checklist into the pair’s progress entry as work starts. Record decisions once here and link to evidence. Update the register after each milestone.

- [ ] **Audit.** Record the preferred job, current metadata, headings, section order, links and enquiry path. Pull latest complete HK Search Console periods, previous comparison, mobile split, queries across landing pages and indexed canonicals. Flag tiny samples and incomplete days.
- [ ] **Compare.** Review relevant [鴻興](https://www.hunghing-demolition.hk/) and [英豪](https://yingho.com.hk/) pages plus any stronger specialist. Record dates, URLs and like-for-like scope. Compare simplicity, customer journey, friendly language, prices, targeting, credibility, project evidence, quotation effort, mobile reading and commercial fit. Separate editorial judgements from measured results.
- [ ] **Decide.** Confirm outstanding policies, rate assumptions, exclusions and who performs the work. Draft bilingual headings and section order. Map each existing fact to keep, simplify, merge or relocate with a destination. Preserve valuable answers and internal links even when a guide is deferred.
- [ ] **Select evidence.** Review existing photos and genuine reviews before reuse. Record source, location, area, duration, work, retained items, protection and handover only where supported. Label scenarios and illustrative photos. Whampoa Garden $26,000, Kwai Chung K83 $112,000 and Hennessy Road $54,000 are comparable-job estimates, never invoiced amounts.
- [ ] **Implement after approval.** Follow the 15N standard above. Use short declarative headings outside FAQs, friendly local wording, one clear quotation route and concise disclosures for exceptions. Adapt the order for Projects and FAQ.
- [ ] **Verify.** Run the scroll review below plus focused localhost checks for both languages. Compare copy, prices, typography, tap targets, keyboard focus, hover, image crops, section gaps, contact alignment, links, WhatsApp drafts, metadata, schema and language switches. Document failures and unverified claims before sign-off.
- [ ] **Release only on approval.** Follow [AGENTS.md](../AGENTS.md) isolated release safeguards. Start from the verified production record, exclude unrelated changes including the shared mobile map fix, inspect the actual diff and automatic scope, and retain mandatory asset, ownership and rollback checks. Verify candidate and live pages. Record deployment ID, live results and separately authorised IndexNow receipt. Schedule a performance comparison when complete data is available.

## Scroll review for all ten pairs

Follow AGENTS.md § Demolition scroll review at audit, before and after edits, and at final review. No screenshots. Measure both languages at 390×844, 429×944 and 1440×900 after fonts, images and reviews settle.

1. With disclosures closed, log total height, maximum scroll and tallest sections. Measure the minimum scroll to useful scope, first price, project evidence, quote and contact in pixels and viewport heights. Use the first answer or example where appropriate. Record visible targets as zero and missing ones explicitly.
2. Repeat using shortcuts, sticky navigation in both directions and floating WhatsApp. Check fixed-header clearance, active menu state and access to every carousel item. Expand the longest scope, pricing and FAQ entries individually and measure added height and access to the next action.
3. Compare the same targets before and after. Identify duplicated copy, oversized media, hidden actions and unnecessary gaps. Preserve type size, useful details and price conditions. These measurements describe layout, not user behaviour.

## 15N comparison record

Localhost, 20 routes × four widths, no screenshots. The two reference routes passed their structural checks. The 18 comparison routes returned REVIEW. These are inspection items, not 18 confirmed defects. No exceptions were automatically approved. In 15O review the process placement and five heading groups in both languages at 390, 429 and 768px. At 390×844 the Chinese residential first price requires 112px of scroll. Preserve that convenience when evaluating order changes. In 16 inspect the missing compact navigation and longer journey. The Chinese main page measured 10,137px against 7,977px for Public Housing. Confirm main service and project targets manually where selectors returned null.

## 15P–15Q verification and release

Focused review passed. Both residential routes went live on 31 December 2026 HKT in dpl_DuJCpJ3ChVy2mqxW1aFHqatLDyHK. Verified both languages, 10 FAQs and 14 information panels per language, live ownership file and Search Console account access. IndexNow received both URLs with HTTP 200 at 15:32 HKT, receipt b6e43272-3d69-4ae3-8c19-8676260bfcd7. Monitor indexing and search performance separately.

## 15O local alignment

Process now leads in both languages. The three existing work disclosures stay together under Site Preparation and Handover / 施工準備及交場 after the projects. Keep three documented projects and four residential related links. Use the Public Housing heading scale, menu spacing, project and related image ratios and credentials width. Preserve the residential hero price, direct pricing jump and original four quotation fields.

At 390×844, the first full table row now requires 696px ZH / 874px EN of scroll, previously 112px / 198px. The hero still displays the HK$12,500 starting rate immediately. Both keyboard pricing jumps landed about 22px below the sticky menu. Contact requires 6,340px / 7,218px. The earlier 15M package predates these changes and cannot be reused.

## Phase 15 progress and baseline

**15A complete.** HK Search Console, 2–29 Dec 2026 versus 4 Nov–1 Dec. Chinese impressions rose from 1 to 87, English from 0 to 3. Both indexed, zero clicks. No reported 住宅清拆 impressions for the residential route. Pricing also surfaces for 全屋清拆 and 裝修清拆. Protect its search intent and avoid drawing ranking conclusions from sparse data.

15A localhost baseline in pixels. Parentheses give viewport heights. Hero scope and quote visible without scrolling. Project means the first named project and contact means the phone row.

| Language / viewport | Height / max scroll | First price | Project | Contact |
|---|---:|---:|---:|---:|
| ZH 390×844 | 13,285 / 12,441 | 1,230 (1.5) | 4,129 (4.9) | 11,422 (13.5) |
| EN 390×844 | 15,158 / 14,314 | 1,409 (1.7) | 4,823 (5.7) | 13,220 (15.7) |
| ZH 429×944 | 13,286 / 12,342 | 1,195 (1.3) | 4,041 (4.3) | 11,366 (12.0) |
| EN 429×944 | 14,842 / 13,898 | 1,308 (1.4) | 4,583 (4.9) | 12,804 (13.6) |
| ZH 1440×900 | 12,019 / 11,119 | 1,145 (1.3) | 3,415 (3.8) | 10,550 (11.7) |
| EN 1440×900 | 13,021 / 12,121 | 1,313 (1.5) | 3,761 (4.2) | 11,518 (12.8) |

At the original 15A baseline, at 390px the four process sections occupy 2,755px ZH and 3,286px EN. Longest pricing expansion adds 656px ZH and 966px EN. Most downward sticky jumps leave 96px mobile and 100px desktop. Quote links then opened blank drafts.

**Historical milestones** — 15B–15D approved, 15E–15K implemented locally, 15L reviewed and 15M refined and prepared locally. 15O supersedes the earlier price-first sequence. Refresh the isolated candidate after any source or checker change.

- **15B** — Confirm standalone minimums, inspection and quote timing, retained finishes, repairs, access, approvals and handover exceptions. Confirm the four-point bilingual enquiry draft.
- **15C** — Review proposed sequence: hero with starting price, trust indicators, pricing, reviews, scope, projects, three steps, credentials, FAQs, related services and contact. Fold comparisons, preparation and handover into the relevant sections. Retain moving, storage and coverage information contextually.
- **15D** — Verify Whampoa Garden, Kennedy Town and Ma On Shan examples, photo provenance and the Tai Koo Shing and Yuen Long testimonials.
- **15E–15K** — Implement approved bilingual changes in stages. **15L** — Compare against the baseline and competitors. **15M** — Prepare an isolated release and await explicit publication approval.

## Backlog — no phase scheduled

**清拆鐵閘 / Residential Metal Gate Removal** — planned bilingual service pair under Residential Demolition. The owner reports frequent enquiries and a profitable standalone job. Keep this separate from the pricing release.

- Target residents who want the metal security gate at their flat entrance dismantled. Make it easy to request a standalone quote without requesting a full flat strip-out.
- Proposed H1s are 清拆鐵閘 and Residential Metal Gate Removal. Check Hong Kong Search Console queries, competitors, existing URLs and internal search intent before choosing final titles and paths.
- Confirm whether removal includes the frame, fixings, disposal and patching. Clarify protection of the main door and finishes, estate permission, access, timing and exclusions. Distinguish removal from repair, installation and scrap purchase.
- Quote standalone work individually. Confirm any starting fee before publishing. Do not reuse larger-project unit rates or the furniture minimum.
- Draft a short WhatsApp prompt for a gate photo or video, approximate size, location and preferred date. Ask for estate instructions if available.
- Keep the page concise. Lead with scope and quotation, then pricing factors, the removal process, verified examples if available, practical FAQs and contact. Review existing photography and customer feedback before drafting.
- Plan contextual links from Residential Demolition and relevant public housing and partial demolition sections. Keep the current pricing tables unchanged.
- Before release, check both languages, reciprocal links, metadata, pricing, WhatsApp destinations, mobile and desktop layout and the AGENTS.md demolition scroll review. No screenshots. Publish only after approval.

## 16A–16K · Main Demolition directory

Approved 40 policies, 15 content decisions and 12 media choices. Local only. Public Housing supplies the visual reference. Intentionally lead with eight service choices, with unauthorised structures and public housing first. Keep six specialist links and two tailored quotation prompts. Detailed unit rates stay on Pricing. Use the three approved Google comments for their actual scope only.

Local DOM checks without screenshots: --demolition-parent and --demolition-reference 16 passed. At 390×844, EN 8,789px (previous 11,811), ZH 7,875px (previous 10,137). First service text requires 220/135px scroll respectively and first table row 1,363/1,220px. Quote and starting price in hero. Chinese height exceeds draft target by 75px. At 768px both use the narrower two-column layout. Check intermediate tablet density, the portrait project crops, records and current credentials at 16L. No production changes.

## 16L–16M · Main directory refinement

Applied all eight refinements locally. Keep two columns below 768px and four above, with compact actions through 1023px. Keep project links usable without scripting. Include components/project-photo-dialog.tsx when preparing a future release. Moved coordination, packing, storage and return details under process preparation. No pricing changes.

Both focused checks and TypeScript passed. Verified photo enlargement on all three slides, keyboard focus return, logo pause and reduced motion without screenshots. At 390px, EN/ZH heights are 8,774/7,860px with first price rows reached after 1,257/1,114px. At 768px, heights are 8,110/7,784px. Registry links point to the corresponding language. Credential validity remains a separate documentary check.
