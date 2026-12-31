# Appliance sub-service implementation plan

## Scope and order

The ten photo tiles on [Appliance Removal](../content/bodies/8524.html) and [棄置電器](../content/bodies/10648.html) define these 20 pages. Work locally on one bilingual pair at a time in parent order. Start with refrigerators as the pilot. Review that pair before applying its layout to another service. The parent pages, blog indexes and other service families remain outside this plan.

The initial inventory was checked against [language pairs](../content/language-pairs.json), the [body index](../content/body-index.json) and both local parent grids on 31 December 2026. The FAQ column records existing questions per language. Recheck the current files, rendered content and live release before each pair. Pending means work under this plan has yet to start.

| Order and service | English route and body | Traditional Chinese route and body | FAQs | Local status |
| --- | --- | --- | ---: | --- |
| 1. Fridges and freezers | /refrigerator-removal/ [8590](../content/bodies/8590.html) | /zh/棄置雪櫃/ [10719](../content/bodies/10719.html) | 7 | Published and verified 31 December 2026 |
| 2. Washers and dryers | /washer-dryer-removal/ [8560](../content/bodies/8560.html) | /zh/棄置洗衣機及乾衣機/ [10640](../content/bodies/10640.html) | 5 | Pending |
| 3. Air conditioners | /air-conditioner-removal/ [8547](../content/bodies/8547.html) | /zh/棄置冷氣機/ [10627](../content/bodies/10627.html) | 5 | Pending |
| 4. Dishwashers | /dishwasher-removal/ [8732](../content/bodies/8732.html) | /zh/棄置洗碗機/ [10635](../content/bodies/10635.html) | 5 | Pending |
| 5. Microwaves | /microwave-disposal/ [8739](../content/bodies/8739.html) | /zh/棄置微波爐/ [10645](../content/bodies/10645.html) | 5 | Pending |
| 6. Ovens and steam ovens | /oven-removal/ [oven-removal](../content/bodies/oven-removal.html) | /zh/棄置焗爐/ [oven-removal-zh](../content/bodies/oven-removal-zh.html) | 5 | Pending |
| 7. Televisions | /television-removal/ [8606](../content/bodies/8606.html) | /zh/棄置電視/ [10722](../content/bodies/10722.html) | 5 | Pending |
| 8. Computers | /computer-recycling/ [8645](../content/bodies/8645.html) | /zh/棄置電腦/ [10738](../content/bodies/10738.html) | 6 | Pending |
| 9. Printers and copiers | /printer-recycling/ [8651](../content/bodies/8651.html) | /zh/棄置打印機/ [10743](../content/bodies/10743.html) | 5 | Pending |
| 10. Electronic waste | /electronic-waste-disposal/ [8632](../content/bodies/8632.html) | /zh/棄置電子廢物/ [10746](../content/bodies/10746.html) | 5 | Pending |

## Design reference and decisions

Use the [furniture sub-service plan](furniture-sub-services-implementation-plan.md) for structure. Compare each language with the latest local Sofa Removal pair ([English](../content/bodies/8395.html), [繁體中文](../content/bodies/10683.html)) and [shared styles](../app/globals.css). Use the Appliance parent for service terminology, pricing context, links and current blog cards. Use the item's own evidence for every promise.

**Approved 31 December 2026.** All ten appliance pairs follow the local Sofa three-step process as each pair comes up for work. Use Send Photos, Get a Free Quote and Sit Back & Relax in English and 傳送相片、免費報價、輕鬆清走 in Traditional Chinese. Merge scheduling and the advance call in step three. Preserve service-specific timing, eligibility and installation conditions. Remove the checklist jump from the steps. Keep required quotation details and working anchors, including the fridge WhatsApp-only checklist. This supersedes the old four-step rule for these ten pairs only.

### Page sequence

1. **Hero.** Preserve the H1, relevant image, verified rating, WhatsApp quote and pricing action. Use one line to clarify what the team collects. Surface critical exclusions early, especially split AC dismantling.
2. **Collection.** Explain what to send, how the quote is confirmed, arrival and collection. Keep the usual quote window conditional on sufficient details, same-day availability conditional and any advance call distinct from arrival or job duration. Keep the steps before the photo on small screens. Avoid business-hour qualifiers.
3. **Fees.** Show the HK$980 minimum per collection even for one item. Keep included labour, access and disposal charges, agreed specialist fees, parking and Discovery Bay vehicle entry at cost against receipts, and applicable deposit and payment terms. Check each page's terms before editing. Put optional detail in a short disclosure. Keep local pricing and WhatsApp actions, including 查看服務收費 linking to /zh/收費/.
4. **Reviews.** Place verified reviews after pricing. Preserve source, wording, dates and attribution. Give general reviews a general heading.
5. **Types collected.** Retain each approved catalogue and useful destinations. For four suitable examples use short labels and relevant images, two across below 768px and four from 768px. Use non-linked examples only where no service destination is lost. Include a natural link back to the matching Appliance parent. Avoid repeating all ten parent tiles.
6. **Service details.** Use short descriptive headings, an introduction and up to three practical points where useful. Alternate photo left then right from 800px, with vertically centred text. Stack photo first below 800px. Use compact disclosures for exceptions. Keep safety, customer responsibilities and extra charges visible before booking.
7. **After collection.** Explain actual recycling, reuse and disposal options. Keep the established cream cards and orange outline icons. Below 800px use compact rows with icons left. From 800px use three columns when three outcomes apply, with icons above and 1rem side padding through 1023px. Avoid promising acceptance, resale or free collection.
8. **Alternatives and coverage.** Keep eligible free routes distinct from paid removal. Verify current official eligibility, locations and language-specific links before changing guidance. Preserve active anchors and the shared service-area banner. Use a compact disclosure for extra detail.
9. **FAQs, guides and contact.** Keep questions that help a customer decide or prepare. Retain useful answers even when a page needs more than six. Move facts before removing duplicates. Use current blog cards directly from the matching blog index, with one card at a time, arrows and keyboard access. Use descriptive inline links for service pages and pricing. Check retired URLs and original fragments. Finish with the item's quotation requirements, WhatsApp and contact details.

## Distinctive content to verify

| Pair | Decisions and conditions to preserve |
| --- | --- |
| Fridges | Doorways, lift and stair access, removable doors, built-in cabinets, commercial and oversized units. Keep emptying, manufacturer-directed defrosting and narrow-door guidance here now that the parent FAQ has been removed. Preserve WhatsApp-only remote quotes. |
| Washers and dryers | Front and top loaders, all-in-one and stacked units. Ask for fitting and access photos, distinguish agreed ordinary hose disconnection from specialist work and keep replacement installation separate. |
| Air conditioners | Window-unit dismantling is quoted separately before booking. Preserve bracket removal, access exclusions, customer reinstatement and the usual 30–60 minutes after arrival for one window unit only. Customers arrange split dismantling separately. Cover removed pipes and brackets, no scaffolding or rope access, and official recycling links. |
| Dishwashers | Confirm accessible ordinary inlet and drain hoses and unplugging by agreement. Customers arrange specialist work. Keep cabinet, plinth, raised-floor and commercial constraints. Preserve the Chinese title. |
| Microwaves | Countertop and built-in units, standard dismantling included with disposal and separate assessment for complex cabinetry. Preserve the Chinese title. |
| Ovens | Retain built-in, steam and commercial coverage. Standard built-in dismantling is included with disposal. Assess complex cabinetry separately. Require professional gas disconnection before collection. Check the parent link. |
| Televisions | Assess wall mounts and brackets first. Exclude repairs and reinstatement. Keep cracked-screen and second-hand purchase answers, older sets and accessory restrictions. |
| Computers | Offices, schools, servers, racks and monitors. Customers erase data before handover. No data wiping, drive destruction or destruction certificates. Check batteries and UPS units separately. |
| Printers | Distinguish printers and large copiers. Explain single-printer collection and the minimum alongside cartridge acceptance only with a printer and subject to condition. Preserve the exact approved Chinese SEO title. |
| Electronic waste | Mixed devices, routers, cables and small electronics. Keep data responsibilities and exclusions, individually assess batteries and UPS units, decline leaking, swollen or hazardous batteries. Retain localised GREEN@COMMUNITY and WEEE links. |

## Workflow and sign-off for each pair

**Before editing** — Record the primary paid enquiry, current search intent and dated Hong Kong mobile Search Console queries by exact landing page for both languages. Flag partial or unavailable data. Compare current production, local files and relevant organic competitors. Save existing SEO fields, schema, photos, review sources, contact prompts, links, anchors, FAQ counts and business terms. Map facts and destinations to keep, simplify, merge, relocate or remove, with reasons. Flag conflicting claims for resolution.

| Stage | Work | Exit check |
| --- | --- | --- |
| 1 | Hero, process, pricing and reviews | Verify quote actions, timing, inclusions, exceptions and the process decision in both languages. |
| 2 | Types, preparation, access and specialist work | Compare photos and layout with Sofa. Confirm all restrictions and original destinations remain accessible. |
| 3 | Recycling, alternatives, areas, FAQs, guides and contact | Test every disclosure, article card, anchor and contact action. Reconcile moved content and link targets. |
| 4 | Full pair review | Compare both pages with their baselines and references, resolve defects and record outstanding checks before sign-off. |

- Check rendered pages without screenshots at 320, 360, 375, 390, 430, 431, 438, 767, 768, 799, 800, 801, 900, 1023, 1024, 1116 and 1440px. Check real wrapping, overflow, image crops, reading order, alignment, touch targets, keyboard focus, hover without underlines, reduced motion and open and closed panels. Check 冷氣機 and 可以 at 320 and 390px.
- Match existing fonts, colours and component spacing. Centre main content within 1088px with at least 16px side margins. Respect narrower blocks. Aim for 40px mobile and 64px desktop section gaps and at least 44px disclosure controls. Measure fridge detail grids and coverage inside their backgrounds.
- Verify prices, translations, WhatsApp messages, internal links, applicable official guidance, canonical URLs, reciprocal language links, headings, structured data and reviews. Preserve established URLs, titles and successful answers. Run focused checks for the pair, including the fridge width check for the pilot. The parent Appliance check alone does not cover these pages. Review intentional FAQ changes against both service and release inventories.
- Record actual results and remaining gaps per stage. Keep release preparation separate from local review. Publish only with owner authorisation through the guarded isolated workflow. Verify the live pair before recording publication. IndexNow requires separate authorisation.

## Progress log

Reuse this entry for each stage. Keep local work, publication and submission dates separate.

| Pair and stage | Baseline and decisions | Changes and checks | Outstanding | Publication and IndexNow |
| --- | --- | --- | --- | --- |
| Fridges · Stage 1 process | Both live and local main texts and titles matched before editing. Preserve commercial, built-in and household enquiries. | Three steps in each language. Retained the final quotation checklist and its anchor. Removed only the step link. | Completed in the full pair review below. | Published |


### Refrigerator Removal process review · 31 December 2026

Hong Kong mobile Search Console, exact landing pages, final data for 30 November–27 December 2026. English recorded 28 impressions, 0 clicks and average position 29.5. Several visible queries concerned rentals. Keep the service clearly about removal. Chinese recorded 365 impressions, 21 clicks and average position 7.24. 商用雪櫃回收 brought 5 clicks from 37 impressions at position 2.59. 雪櫃回收公司 brought 3 from 44 at 6.77. Preserve commercial coverage and the distinction between paid collection and free recycling.

The [Priceright moving price list](https://www.priceright.com.hk/moving-price-list-hk/) distinguishes fridge configurations. Keep the existing model examples and access guidance. Do not import moving rates into disposal quotes.

Kept the fridge collection photo, 10-minute quote after sufficient details, conditional same-day arrival in as little as one hour and the 15–30 minute advance call. H1, metadata, reviews, pricing and seven FAQs remained unchanged. The third step describes arrival, not completion.

Compared both languages with local Sofa. Process layout passed the 17 widths above and the focused fridge checker passed its 18 widths. At 390px the English process went from 731 to 663px and Chinese from 620 to 526px. The photo follows the steps below 800px and sits to the right from 800px. The normalised main markup outside the process list was unchanged after excluding dynamic reviews and scripts.

### Refrigerator Removal full pair review · 31 December 2026

- Stage 1 kept the three steps, original hero photo, three reviews, HK$980 starting price and parking and Discovery Bay conditions. Added hero actions and grouped quote factors under fees.
- Stage 2 used three verified model photos. Freezers remain in the model details because there was no separate freezer photo. Alternating sections cover built-in units, commercial work and preparation, including access and permissions.
- Stage 3 separated paid collection from [government recycling options](https://www.wastereduction.gov.hk/en-hk/waste-reduction-programme/weee-hk). Retained coverage, seven FAQs per language, the WhatsApp checklist and existing destinations. Replaced manual cards with two current catalogue guides in a single-card carousel.
- Stage 4 compared SEO, schema, reviews and links with the previous pages. Checked both languages at all 17 planned widths, disclosures, image loading, carousel arrows and keyboard interaction. Checked pricing hover and focus with reduced motion at 390 and 1440px. All 16 internal targets per language resolved. Fridge width checks at 18 widths, affected UI and heading checks, TypeScript and offline release checks passed.
- Published and verified both routes on 31 December 2026 (dpl_Hr9erC9HSLbfQhrE8o3M8ECSWgiX). Search Console ownership confirmed. IndexNow not submitted.
