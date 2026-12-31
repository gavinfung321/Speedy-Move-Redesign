# Furniture sub-service implementation plan

## Scope and order

The nine cards on Furniture Disposal define the 18 routes below. Check content/language-pairs.json and content/body-index.json before editing. Body numbers refer to HTML files under content/bodies. The [parent service plan](furniture-disposal-implementation-plan.md) covers a separate page pair.

| Order and service | English route and body | Traditional Chinese route and body | Local status |
| --- | --- | --- | --- |
| 1. Sofa Removal | /sofa-removal/ 8395 | /zh/棄置梳化/ 10683 | Reference complete. Latest revisions unpublished |
| 2. Mattress Disposal | /mattress-disposal/ 8042 | /zh/棄置床褥/ 10704 | Stage 4 refinements complete locally. Unpublished |
| 3. Bed Frame Removal | /bed-removal/ 8515 | /zh/棄置床架/ 10697 | Stage 4 refinements complete locally. Unpublished |
| 4. Wardrobe Removal | /wardrobe-removal/ 8570 | /zh/棄置衣櫃/ 10693 | Pending |
| 5. Table and Desk Removal | /table-desk-removal/ 8718 | /zh/棄置桌子與書桌/ 10700 | Pending |
| 6. Massage Chair Disposal | /massage-chair-disposal/ 10766 | /zh/棄置按摩椅/ 10772 | Implemented locally for paid single and multi-chair collections. Owner approved coverage inside pricing, visible alternatives, six FAQs and removal of the standalone checklist. Original reviews and three case photos retained. Four generated product illustrations. Shortened types, dismantling, case and free collection copy. Dismantling terms visible inline, fixed three-photo collage at all widths. Both routes passed focused checks at 320, 390, 768, 799, 800 and 1440px. Process audit flagged other routes only. Dismantling and commercial headings centred below 800px and left-aligned from 800px, verified in both languages. Local preflight on dpl_6LjB7AH2aVhpGPYMAS9h2oPv8kLi passed with exactly two routes, 17 widths and six FAQs per language. Published and verified in dpl_brwXcC8rrpTxDhNtUjiPqd7csnkM. Search Console ownership checked. IndexNow received both URLs on 2026-12-31 (HTTP 200). |
| 7. Piano Removal | /piano-removal/ 8638 | /zh/棄置鋼琴/ 10754 | Pending |
| 8. Outdoor Furniture Removal | /outdoor-furniture-removal/ 8702 | /zh/戶外傢俬棄置/ 10688 | Pending |
| 9. Pool Table Removal | /pool-table-removal/ 8712 | /zh/棄置桌球枱/ 10751 | Pending |

Mattress checks covered both languages at 17 widths, keyboard operation of the new disclosures, metadata, structured data, review content and links. Commercial collection now precedes the three recycling and disposal cards. Both old article redirects reach the visible disposal-methods accordion. All five FAQs per language opened locally. Before publication, account for the generated card sheet and landscape lift illustration in isolated release preparation and verify the mattress disclosures against the release checker.

### Bed Frame Removal, Stages 1–4

Stage 4 shortened the English hero, simplified dismantling and recycling, and aligned both service area headings. Same-day conditions are in the collection process. Access instructions and the full-clearance video commitment are in the second pricing disclosure, bed-quote-info. Both languages passed 17-width checks. Release preparation must account for the image sheet, four FAQs and bed-specific disclosures.

Stage 3 added three recycling and disposal cards, an alternatives accordion, four FAQs and the shared item contact section. The donation link remains in the alternatives accordion. Rendered link counts and destinations, SEO and review fingerprints matched Stage 2. Checked both languages at 17 widths and tested the disclosures by keyboard on mobile and desktop.

Stage 2 uses alternating photos for dismantling and bedroom clearance, with separate disclosures for fixed or electric beds and moving an existing frame. Both languages were compared with Sofa Removal across 17 widths. Keep the assessment requirements and the exclusion for dismantling alone when simplifying FAQs in Stage 3.

Prioritise dismantling with collection, including mattresses and bedroom furniture. Keep the exclusion for dismantling alone. Hong Kong mobile GSC baseline for 30 November–27 December 2026, by exact landing page (impressions / average position): English bed removal service 2 / 1.0, bed frame disposal 1 / 9.0. Chinese 拆床服務 42 / 6.5, 回收床架 16 / 4.4, 棄置床架 13 / 3.6, 床架回收 10 / 3.4.

Checked both local pages against Sofa and Mattress at 17 widths, including card layout and process order. Checked the new accordions by keyboard at 390px and 1440px. Rendered SEO, review and WhatsApp checks matched the baseline. The four bed examples share a generated illustration sheet at public/furniture-disposal/bed-frames.webp. Include it in future release preparation.

## Design reference

Start with the latest local [English sofa body](../content/bodies/8395.html), [Chinese sofa body](../content/bodies/10683.html) and [responsive styles](../app/globals.css). Inspect the rendered pages, including the rules scoped to .sofa-types. An older deployment or prepared package may omit the final revisions. Keep the shared visual language while tailoring content to each item.

1. **Hero** — Keep the established H1, service photograph, Google rating source, WhatsApp quote and pricing actions. Omit extra promotional strips and logo carousels.
2. **Collection** — Show three steps covering the enquiry, quote and collection. Below 800px put steps before the photo. No separate quotation checklist or step link. Distinguish arrival from completion and preserve timing conditions.
3. **Fees** — Show the applicable minimum, inclusions with orange bullets and a compact pricing accordion for extra charges and quotation conditions. Keep the local pricing and WhatsApp actions. Use 查看服務收費 for /zh/收費/.
4. **Reviews** — Keep selected Google reviews directly after fees, with their original source, wording and attribution.
5. **Types collected** — Where four meaningful examples and suitable photos exist, use four non-linked photo cards with short labels. Use two columns below 768px and four above or at 768px. Follow with one balanced, centred paragraph up to 800px wide and a relevant localised Furniture Disposal link. Preserve useful service destinations elsewhere if replacing linked cards.
6. **Service details** — Use short descriptive headings in English title case and natural Hong Kong Chinese. Follow Sofa Dismantling and Commercial Sofa Removal for structure. Use a short introduction, typically three orange bullets and a compact native accordion for exceptions. At 800px and above alternate photos left then right, vertically centred with the text. Stack photo first below 800px. Keep important restrictions visible near the decision.
7. **After collection** — Explain recycling, donation and disposal where applicable. Use deep orange outline icons on the existing cream cards. Below 800px stack compact rows with icons on the left, including at 768–799px. From 800px use three columns with centred icons above the copy and 1rem inline padding through 1023px. Explain who assesses acceptance. Never guarantee reuse or recycling.
8. **Alternatives** — Use one compact accordion with short orange bullets. Keep relevant donation, retailer, public collection and guide links in the correct language. Distinguish paid transport from donation.
9. **Service areas, FAQs and contact** — Retain the shared area banner and coverage terms. Aim for four to six genuine, distinct FAQs. Relocate essential conditions before removing repetition. Keep relevant related links, contact actions and map.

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
| Pool table | Slate, weight, dismantling, access and loading arrangements |

## Workflow for each pair

1. Record the intended paid enquiry, including multi-item work where relevant. Save dated Hong Kong mobile GSC query and landing-page baselines for both languages. Separate partial data and preserve successful answers. Flag unavailable data.
2. Compare live and local content with relevant organic competitors for customer information gaps. Map each existing fact and link to keep, simplify, merge, relocate or remove. Record destinations and reasons.
3. Implement locally in both languages. Preserve URLs, titles, H1s, canonicals, language alternates, schema, review sources, WhatsApp messages, prices, timing, exclusions and safety terms unless separately approved. Never copy sofa-specific promises into another service.
4. Review both rendered pages from hero to footer against the local sofa pair. Check phone, tablet and desktop using DOM measurements without screenshots. Include 320, 360, 375, 390, 430, 431, 438, 767, 768, 799, 800, 801, 900, 1023, 1024, 1116 and 1440px. Check wrapping, overflow, image crops, alignment, reading order, keyboard focus, touch targets and open and closed disclosures.
5. Check localised links, anchors, pricing, contact actions, reviews, metadata, structured data and policy parity. Run applicable focused checks under [project instructions](../AGENTS.md). Record automated results separately from editorial review, exceptions and unverified items.
6. Update the status table after review. When requested, prepare a fresh isolated package containing only approved changes. Follow all release safeguards. Keep local completion, publication and IndexNow submission separate. Never reuse a package prepared before later edits.
