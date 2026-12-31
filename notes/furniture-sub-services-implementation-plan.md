# Furniture sub-service implementation plan

Read the [Cursor handover](cursor-handover.md) first. Seven pairs have shipped. Piano is next, followed by Pool Table. Existing service notes below are historical. Confirm the current deployment before any release. Follow the [10 procedures](#procedures-for-each-pair) for every remaining pair.

## Scope and order

The nine cards on Furniture Disposal define the 18 routes below. Check content/language-pairs.json and content/body-index.json before editing. Body numbers refer to HTML files under content/bodies. The [parent service plan](furniture-disposal-implementation-plan.md) covers a separate page pair.

| Order and service | English route and body | Traditional Chinese route and body | Redesign status |
| --- | --- | --- | --- |
| 1. Sofa Removal | /sofa-removal/ 8395 | /zh/棄置梳化/ 10683 | Published — design reference |
| 2. Mattress Disposal | /mattress-disposal/ 8042 | /zh/棄置床褥/ 10704 | Published |
| 3. Bed Frame Removal | /bed-removal/ 8515 | /zh/棄置床架/ 10697 | Published |
| 4. Wardrobe Removal | /wardrobe-removal/ 8570 | /zh/棄置衣櫃/ 10693 | Published |
| 5. Table and Desk Removal | /table-desk-removal/ 8718 | /zh/棄置桌子與書桌/ 10700 | Published |
| 6. Massage Chair Disposal | /massage-chair-disposal/ 10766 | /zh/棄置按摩椅/ 10772 | Published and verified for paid single and multi-chair collections. Owner approved coverage inside pricing, visible alternatives, six FAQs and removal of the standalone checklist. Original reviews and three case photos retained. Four generated product illustrations. Shortened types, dismantling, case and free collection copy. Dismantling terms visible inline, fixed three-photo collage at all widths. Both routes passed focused checks at 320, 390, 768, 799, 800 and 1440px. Process audit flagged other routes only. Dismantling and commercial headings centred below 800px and left-aligned from 800px, verified in both languages. Earlier local preflight on dpl_6LjB7AH2aVhpGPYMAS9h2oPv8kLi passed with exactly two routes, 17 widths and six FAQs per language. Published and verified in dpl_brwXcC8rrpTxDhNtUjiPqd7csnkM. Search Console ownership checked. IndexNow received both URLs on 2026-12-31 (HTTP 200). |
| 7. Piano Removal | /piano-removal/ 8638 | /zh/棄置鋼琴/ 10754 | Reviewed. Complete procedures 1–3, then [Stage 1](piano-removal-implementation-plan.md). No redesign edits yet |
| 8. Outdoor Furniture Removal | /outdoor-furniture-removal/ 8702 | /zh/戶外傢俬棄置/ 10688 | Published — latest compact reference |
| 9. Pool Table Removal | /pool-table-removal/ 8712 | /zh/棄置桌球枱/ 10751 | Stage 3 implemented locally and waiting for owner review. Competitor comparison recorded 1 January 2027. Unpublished. |

Mattress checks covered both languages at 17 widths, keyboard operation of the new disclosures, metadata, structured data, review content and links. Commercial collection now precedes the three recycling and disposal cards. Both old article redirects reach the visible disposal-methods accordion. All five FAQs per language opened locally. For subsequent releases, account for the generated card sheet and landscape lift illustration in isolated release preparation and verify the mattress disclosures against the release checker.

### Bed Frame Removal, Stages 1–4

Stage 4 shortened the English hero and simplified dismantling and recycling. The published layout consolidates coverage into pricing. Same-day conditions are in the collection process. Access instructions and the full-clearance video commitment are in the second pricing disclosure, bed-quote-info. Both languages passed 17-width checks. Release preparation must account for the image sheet, four FAQs and bed-specific disclosures.

Stage 3 added three recycling and disposal cards, an alternatives accordion, four FAQs and the shared item contact section. The donation link remains in the alternatives accordion. Rendered link counts and destinations, SEO and review fingerprints matched Stage 2. Checked both languages at 17 widths and tested the disclosures by keyboard on mobile and desktop.

Stage 2 uses alternating photos for dismantling and bedroom clearance, with separate disclosures for fixed or electric beds and moving an existing frame. Both languages were compared with Sofa Removal across 17 widths. Keep the assessment requirements and the exclusion for dismantling alone when simplifying FAQs in Stage 3.

Prioritise dismantling with collection, including mattresses and bedroom furniture. Keep the exclusion for dismantling alone. Hong Kong mobile GSC baseline for 30 November–27 December 2026, by exact landing page (impressions / average position): English bed removal service 2 / 1.0, bed frame disposal 1 / 9.0. Chinese 拆床服務 42 / 6.5, 回收床架 16 / 4.4, 棄置床架 13 / 3.6, 床架回收 10 / 3.4.

Checked both local pages against Sofa and Mattress at 17 widths, including card layout and process order. Checked the new accordions by keyboard at 390px and 1440px. Rendered SEO, review and WhatsApp checks matched the baseline. The four bed examples share a generated illustration sheet at public/furniture-disposal/bed-frames.webp. Include it in future release preparation.

## Design reference

Use the latest [Sofa EN](../content/bodies/8395.html) and [Sofa ZH](../content/bodies/10683.html) for the design, [Outdoor EN](../content/bodies/8702.html) and [Outdoor ZH](../content/bodies/10688.html) for the compact layout, and Table and Desk for specialist rows. Inspect rendered routes and [shared styles](../app/globals.css). Keep photo positions stable when opening accordions. Verify the route uses AccordionPhotos where needed. Keep short hero taglines without final punctuation, descriptive headings outside FAQs and concise Hong Kong wording. Avoid redundant links and lists.

1. **Hero** — Keep the established H1, service photograph, Google rating source, WhatsApp quote and pricing actions. Omit extra promotional strips and logo carousels.
2. **Collection** — Show three steps covering the enquiry, quote and collection. Below 800px put steps before the photo. No separate quotation checklist or step link. Distinguish arrival from completion and preserve timing conditions.
3. **Fees** — Show the applicable minimum, inclusions with orange bullets and a compact pricing accordion for extra charges and quotation conditions. Keep the local pricing and WhatsApp actions. Use 查看服務收費 for /zh/收費/.
4. **Reviews** — Keep selected Google reviews directly after fees, with their original source, wording and attribution.
5. **Types collected** — Where four meaningful examples and suitable photos exist, use four non-linked photo cards with short labels. Use two columns below 768px and four above or at 768px. Follow with one balanced, centred paragraph up to 800px wide and a relevant localised Furniture Disposal link. Preserve useful service destinations elsewhere if replacing linked cards.
6. **Service details** — Use short descriptive headings in English title case and natural Hong Kong Chinese. Follow Sofa Dismantling and Commercial Sofa Removal for structure. Use a short introduction, typically three orange bullets and a compact native accordion for exceptions. At 800px and above alternate photos left then right, vertically centred with the text. Stack photo first below 800px. Keep important restrictions visible near the decision.
7. **After collection** — Explain recycling, donation and disposal where applicable. Use deep orange outline icons on the existing cream cards. Below 800px stack compact rows with icons on the left, including at 768–799px. From 800px use three columns with centred icons above the copy and 1rem inline padding through 1023px. Explain who assesses acceptance. Never guarantee reuse or recycling.
8. **Alternatives** — Use one compact accordion with short orange bullets. Keep relevant donation, retailer, public collection and guide links in the correct language. Distinguish paid transport from donation.
9. **Service areas, FAQs and contact** — Follow Outdoor and Table and Desk for new redesigns. Move coverage, access conditions and the localised area link into the quote disclosure. Keep the existing anchor, four to six distinct FAQs, relevant links, contact actions and map. Leave established exceptions intact. Piano keeps visible government guidance.

Reuse established fonts, colours, focus states and spacing. Centre main content within 1088px with at least 16px side margins. Respect narrower shared blocks. Aim for 40px mobile and 64px desktop section gaps. Keep accordion controls at least 44px tall. Avoid forced line breaks, filler and repeated keyword links.

## Distinctive content to verify

Use these topics to guide the review. Confirm service policies and examples before making claims.

| Service | Customer decisions to cover |
| --- | --- |
| Sofa | Doorways, sectional and powered mechanisms, stairs, consent before disposal-only cutting, fixed seating and replacement timing |
| Mattress | Replacement delivery, packaging by arrangement, bed frames, lift access, rolling where safe, no cutting, pest treatment, sealing and labelling |
| Bed frame | Bunks, storage beds, hydraulic mechanisms, dismantling and mattress collection |
| Wardrobe | Freestanding versus built-in units, sliding doors, mirrors, fittings and separate assessments |
| Table and desk | Glass or stone tops, weight, detachable legs, dining sets and office desks |
| Massage chair | Power, model, weight, removable parts, lift dimensions and stairs |
| Piano | Upright, baby grand and digital models, weight, access and specialist handling requirements |
| Outdoor furniture | Balcony and rooftop access, bulky sets, fixed items and building restrictions |
| Pool table | Disposal only, slate, weight, dismantling, access, loading, antique parts and independent donation transport |

## Implementation stages

1. Hero, three steps, pricing, reviews and type cards.
2. Two specialist photo sections with handling, access and restrictions.
3. Recycling, alternatives, coverage, FAQs and contact. Retain distinctive content that customers rely on.
4. Read-only bilingual review. Report refinements before implementing them.

Work locally on the requested stage only. Keep implementation, release approval and IndexNow separate.

## Procedures for each pair

Complete these 10 procedures for every remaining pair. Do not start Stage 1 until procedures 1–3 are recorded. After each implementation stage, run procedures 8 and 9 for the changed sections. Procedure 10 records the result. Publication and IndexNow each need separate approval.

1. Record the paid enquiry, search intent and dated Hong Kong mobile Search Console queries by exact landing page for both languages. Flag partial or unavailable data. Do not invent figures.
2. Compare production, local files and relevant Hong Kong competitors in English and Traditional Chinese. Record the review date and source links. Compare scope, exclusions, pricing, access, preparation, FAQs and evidence. Do not copy competitor wording, rates or claims.
3. Save SEO, schema, photos, reviews, links, anchors, FAQs and business terms. Map each fact to keep, simplify, merge, move or remove, with destinations and reasons.
4. Stage 1: hero, three-step process, pricing, reviews and types. Implement locally in both languages. Preserve URLs, titles, H1s, canonicals, language alternates, schema, review sources, WhatsApp messages, prices, timing, exclusions and safety terms unless separately approved. Never copy sofa-specific promises into another service.
5. Stage 2: specialist handling, preparation, access and restrictions.
6. Stage 3: recycling, alternatives, coverage, FAQs, guides and contact. Retain distinctive content that customers rely on.
7. Stage 4: read-only full pair review against baselines and Sofa or Outdoor references. Report refinements before implementing them.
8. Check both languages at 320, 360, 375, 390, 430, 431, 438, 767, 768, 799, 800, 801, 900, 1023, 1024, 1116 and 1440px. Use DOM measurements without screenshots. Check wrapping, overflow, image crops, alignment, reading order, keyboard focus, touch targets, hover without underlines, reduced motion and open and closed disclosures.
9. Verify prices, translations, WhatsApp, localised links, anchors, official guidance where used, canonicals, headings, schema and reviews. Run the applicable focused checks under [project instructions](../AGENTS.md). Record automated results separately from editorial review, exceptions and unverified items.
10. Record results and remaining gaps in this plan and the pair plan after owner review. When requested, prepare a fresh isolated package containing only approved changes. Follow all release safeguards. Keep local completion, publication and IndexNow submission separate. Never reuse a package prepared before later edits.
