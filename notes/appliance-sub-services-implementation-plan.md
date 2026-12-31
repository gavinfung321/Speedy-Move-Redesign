# Appliance sub-service implementation plan

## Scope and order

The ten photo tiles on [Appliance Removal](../content/bodies/8524.html) and [棄置電器](../content/bodies/10648.html) define these 20 pages. Work locally on one bilingual pair at a time in parent order. Start with refrigerators as the pilot. Review that pair before applying its layout to another service. The parent pages, blog indexes and other service families remain outside this plan.

The initial inventory was checked against [language pairs](../content/language-pairs.json), the [body index](../content/body-index.json) and both local parent grids on 31 December 2026. The FAQ column records existing questions per language. Recheck the current files, rendered content and live release before each pair. Pending means work under this plan has yet to start.

| Order and service | English route and body | Traditional Chinese route and body | FAQs | Local status |
| --- | --- | --- | ---: | --- |
| 1. Fridges and freezers | /refrigerator-removal/ [8590](../content/bodies/8590.html) | /zh/棄置雪櫃/ [10719](../content/bodies/10719.html) | 7 | Published and verified 31 December 2026 |
| 2. Washers and dryers | /washer-dryer-removal/ [8560](../content/bodies/8560.html) | /zh/棄置洗衣機及乾衣機/ [10640](../content/bodies/10640.html) | 6 | Local pair unpublished. Competitor comparison and Stage 4 review recorded 1 January 2027 |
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
| Washers and dryers | Front and top loaders, all-in-one, stacked units and built-in washers. Ask for fitting and access photos, distinguish agreed ordinary hose disconnection from specialist work and keep replacement installation separate. Speedy Move can collect a built-in washer from a kitchen cabinet and take off the cabinet door or panel. Do not copy fridge cabinet-keeping, repair or reinstatement claims. Owner confirmed on 1 January 2027 that taking off the cabinet door or panel is not included in the HK$980 minimum. |
| Air conditioners | Window-unit dismantling is quoted separately before booking. Preserve bracket removal, access exclusions, customer reinstatement and the usual 30–60 minutes after arrival for one window unit only. Customers arrange split dismantling separately. Cover removed pipes and brackets, no scaffolding or rope access, and official recycling links. |
| Dishwashers | Confirm accessible ordinary inlet and drain hoses and unplugging by agreement. Customers arrange specialist work. Keep cabinet, plinth, raised-floor and commercial constraints. Preserve the Chinese title. |
| Microwaves | Countertop and built-in units, standard dismantling included with disposal and separate assessment for complex cabinetry. Preserve the Chinese title. |
| Ovens | Retain built-in, steam and commercial coverage. Standard built-in dismantling is included with disposal. Assess complex cabinetry separately. Require professional gas disconnection before collection. Check the parent link. |
| Televisions | Assess wall mounts and brackets first. Exclude repairs and reinstatement. Keep cracked-screen and second-hand purchase answers, older sets and accessory restrictions. |
| Computers | Offices, schools, servers, racks and monitors. Customers erase data before handover. No data wiping, drive destruction or destruction certificates. Check batteries and UPS units separately. |
| Printers | Distinguish printers and large copiers. Explain single-printer collection and the minimum alongside cartridge acceptance only with a printer and subject to condition. Preserve the exact approved Chinese SEO title. |
| Electronic waste | Mixed devices, routers, cables and small electronics. Keep data responsibilities and exclusions, individually assess batteries and UPS units, decline leaking, swollen or hazardous batteries. Retain localised GREEN@COMMUNITY and WEEE links. |

## Workflow and sign-off for each pair

Complete these 10 procedures for every remaining pair. Do not start Stage 1 until procedures 1–3 are recorded.

1. Record the paid enquiry, search intent and dated Hong Kong mobile Search Console queries by exact landing page for both languages. Flag partial or unavailable data.
2. Compare production, local files and relevant Hong Kong competitors in English and Traditional Chinese. Record the review date and source links.
3. Save SEO, schema, photos, reviews, links, anchors, FAQs and business terms. Map each fact to keep, simplify, merge, move or remove, with reasons.
4. Stage 1: hero, process, pricing and reviews.
5. Stage 2: types, preparation, access and specialist work.
6. Stage 3: recycling, alternatives, areas, FAQs, guides and contact.
7. Stage 4: full pair review against baselines and references.
8. Check both languages at the planned widths, wrapping, crops, reading order, disclosures, keyboard, hover and reduced motion.
9. Verify prices, translations, WhatsApp, links, official guidance, canonicals, headings, schema and reviews. Run the focused pair checker.
10. Record results and gaps in this plan. Publish and IndexNow only with separate approval.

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
- Published and verified both routes on 31 December 2026 (dpl_Hr9erC9HSLbfQhrE8o3M8ECSWgiX). Search Console ownership confirmed. IndexNow received both refrigerator URLs on 31 December 2026 at 18:12 HKT (HTTP 200, 2 submitted, 0 skipped).

### Washer and Dryer Removal full pair review · 31 December 2026

Search Console API access failed on 31 December 2026 (`searchconsole.googleapis.com` disabled in project 253367402103). The local `notes/gsc-2026-12-28.zip` export is furniture-only and has no washer rows. No washer query baseline is available. Titles, descriptions, H1s, canonicals and schema hashes were preserved.

Baselines saved outside the tree at `C:\Users\gavin\.speedy-move\baselines\washer-8560-10640-2026-12-31\`. Live pages matched the previous local four-step content before editing.

- Stage 1 kept the original hero photo, H1s, three washer reviews, HK$980 minimum, parking and Discovery Bay receipt conditions. Added hero rating and quote actions. Replaced the four-step process with Send Photos / Get a Free Quote / Sit Back & Relax and 傳送相片 / 免費報價 / 輕鬆清走. Kept the usual 10-minute quote after sufficient details, conditional same-day arrival in as little as one hour, installation condition and 15–30 minute advance call. Removed the step checklist jump. Kept the final WhatsApp-only quotation checklist.
- Stage 2 used the existing washer photos only. Owner approved the type-tile labels on 31 December 2026: Front-Loading Washers / 前置式洗衣機, Washer and Dryer / 洗衣機及乾衣機, and Stacked Units / 疊放式機組. Top-loaders, dryers as a product list, and washer-dryers stay in the models disclosure. Alternating sections cover hose and power connections, stacked machines and tight spaces, and preparation. Alternating sections cover hose and power connections, stacked machines and tight spaces, and preparation. Agreed ordinary disconnection stays distinct from specialist work. Replacement installation remains separate. On-site duration stays 30–60 minutes after arrival.
- Stage 3 kept paid recycling, donation and resale cards, plus a disclosure for government WEEE eligibility: washers rated up to 15 kg and standalone tumble dryers, retailer same-class removal, and 2676 8888 / WhatsApp 6081 5096. Five FAQs per language were retained and shortened where they repeated the stacked-machine instruction. Catalogue guides replaced the old manual cards: sell/donate/recycle and junk disposal, one card at a time with arrows.
- Stage 4 compared both languages with local Refrigerator Removal. Layout checks passed at 320, 360, 375, 390, 430, 431, 438, 767, 768, 799, 800, 801, 900, 1023, 1024, 1116 and 1440px, including overflow, process order, alternating photos, recycling cards, type tiles, 44px disclosures, FAQ and disclosure interaction, desktop carousel arrows, WhatsApp actions and hover without underlines. Heading line checks passed at 320, 360, 375, 390, 430, 768 and 1440px. `npm run check:consistency -- --washer` passed 18 widths on both routes with 0 failures. All 10 internal targets per language returned 200. Titles, descriptions and canonicals matched the previous pages.
- Chinese copy was reviewed with GPT 6.3 Astra low. Applied grammar, dryer-coverage and terminology fixes without changing prices, timing or service conditions. `--washer` passed again after those edits.
- Owner asked to remove the standalone service-area section from this sub-service pair, then restore the coverage facts inside the fees disclosure. Both languages now keep the 18-district coverage, village and restricted-access note, and localised locations link in How We Calculate Your Quote / 收費計算方式. `#service-areas` remains on the coverage item so existing jumps still work. The old skyline banner styles are turned off for that inline anchor. `--washer` passed 18 widths after the move.
- 1 January 2027: Owner asked for a friendlier Chinese process tone, then asked for the English pair to be updated with any Chinese copy change. Step 2 now uses 收齊資料後 and "once we have the details", matching Sofa Removal. Step 3 keeps installation and same-day conditions in both languages. Chinese step 3 uses 可即日清走; English step 3 stays on the existing same-day collection wording. The owner's shorter Chinese step 3 omitted those washer conditions, so they stayed.
- 1 January 2027: Owner then approved the shorter step 3 because the previous washer wording was too long. Chinese now uses 視乎檔期，最快可在 1 小時內上門。師傅會提前 15 至 30 分鐘致電。 English now uses Depending on availability, we can arrive in as little as 1 hour. We’ll call 15–30 minutes before we arrive. Same-day collection and the installation condition no longer appear in washer step 3. Installation photos remain in stacked, preparation and quote-checklist copy. Same-day collection is no longer stated on the washer pair.
- 1 January 2027: Owner confirmed built-in washer collection from a kitchen cabinet, including taking off the cabinet door or panel. Added built-in coverage to both descriptions, type introductions, model lists, quote factors, hose-and-power copy, quote checklists and a sixth FAQ. Did not state that door or panel removal is included in HK$980. Did not copy fridge cabinet-keeping, repair or reinstatement claims. Type tiles stay at three until a people-free built-in washer photo is generated and approved. Prep section, hero support and Chinese types heading remain unchanged pending owner decisions. GPT 6.3 Astra low was requested earlier for Chinese review and is unavailable; no substitute model was used.
- 1 January 2027: Owner asked why the pending heading, prep-section drop and hero option C were not applied, and where the built-in photo was. Applied 洗衣機及乾衣機種類 / Washer and Dryer Types, hero 嵌入式洗衣機也可上門清走。 / Built-in washers can be collected too., and removed 清運前的準備 / Preparing for Collection. Empty-drum instruction moved into the quote checklist. Duration stays in the FAQ. Broken-machine photos stay in the FAQ. Built-in tile photo is still missing: image generation failed again, so the three approved tiles are unchanged.
- 1 January 2027: Owner confirmed that taking off a built-in washer cabinet door or panel is not included in the HK$980 minimum. Fees, hose section and built-in FAQ now say that work is quoted separately. Step 1 now uses the shorter sofa wording in both languages. Three type tiles stay. Built-in photo generation was retried and failed again.
- 1 January 2027: Owner approved the generated people-free built-in washer photo. Added a fourth type tile in both languages: Built-in Washers / 嵌入式洗衣機, using `/washer-dryer-removal/built-in.webp`. The type grid is two columns below 768px and four columns from 768px. The photo is illustrative, not evidence of a completed job.
- Outstanding: Search Console query data; `--preservation` and `--process-audit` still fail on unrelated unpublished furniture, junk and piano pages already in the working tree. Washer routes were not among those failures. Unpublished. IndexNow not submitted.
- 1 January 2027: After the competitor comparison and Stage 4 review, the owner restored hero support that names washer and dryer collection while keeping built-in coverage. English now uses “We collect washers and dryers, including built-in models.” Chinese now uses 「洗衣機、乾衣機及嵌入式洗衣機均可上門清走。」 with 嵌入式洗衣機 kept together on narrow screens. Titles and H1s unchanged. `--washer` passed 18 widths after the copy and hash updates.
- 1 January 2027: Owner confirmed residual water is drained only when needed and should not be promised on the page. Owner also confirmed dryer-only collection from a stacked set. Stacked FAQs now say one machine or both can be collected, including the dryer only. `--washer` passed 18 widths after the FAQ and hash updates.
- 1 January 2027: Owner approved two generated people-free photos. Hose and Power Connections now uses `/washer-dryer-removal/hose-connections.webp`. The quote checklist now uses `/washer-dryer-removal/quote-checklist.webp`. Both are illustrative, not evidence of a completed job. The four type tiles are unchanged. `--washer` passed 18 widths after the media hash updates.
- 1 January 2027: Owner approved a generated people-free indoor stacked photo after rejecting balcony versions. Stacked Machines and Tight Spaces now uses `/washer-dryer-removal/stacked-section.webp`. The stacked type tile still uses the existing bathroom photo. The photo is illustrative, not evidence of a completed job. `--washer` passed 18 widths after the media hash updates.
- 1 January 2027: Owner approved a generated hero photo of one worker collecting one washer, with a black chest logo only. Both heroes now use `/washer-dryer-removal/hero.webp` with `background-position:30% center`. The photo is illustrative, not evidence of a completed job. Social image unchanged. `--washer` passed 18 widths after the media hash updates.
- 1 January 2027: Owner approved a 1200×630 social crop of the hero. Both language pages now use `/washer-dryer-removal/share.jpg`. Local HTML has one absolute og:image and twitter:image, large-image card, and the JPEG returns 200. `--washer` passed 18 widths after the metadata hash updates.
- 1 January 2027: Owner rejected a generated stacked type-tile photo and kept the existing stacked bathroom tile photo. Hero, stacked section, quote checklist and social image no longer use that scene.
- 1 January 2027: Owner chose to leave the remaining type-tile photos unchanged: front-loader, washer and dryer, stacked units, and built-in.
- 1 January 2027: Fresh pair review after the photo and copy changes. Both routes returned 200. Titles, descriptions, H1s, canonicals, reciprocal hreflang, Service schema with `/#business`, and the new social image matched. Item pages still omit FAQPage. Six FAQs match in both languages. Internal body links returned 200. `--washer` passed 18 widths with 0 failures. Search Console remained unavailable. GPT 6.3 Astra low remained unavailable for a new Chinese pass. Pair remains unpublished.
- 1 January 2027: Owner approved renaming the models disclosure to match the listed types. Chinese now uses 常見洗衣機及乾衣機種類. English now uses Washer and Dryer Types. `--washer` passed 18 widths after the copy and answers hash updates.
- 1 January 2027: English types-list em dashes were replaced with colons to match the Chinese list. `--washer` passed 18 widths after the English copy and answers hash updates.
- 1 January 2027: Owner approved a bilingual repetition cut. Types introductions no longer repeat the leave-in-place instruction. Hose sections now ask for connection photos without repeating that instruction. Leave-in-place remains in the stacked section, relevant FAQs and quote checklist. `--washer` passed 18 widths after the copy hash updates.
- 1 January 2027: Owner reviewed the front-loader and side-by-side type tiles and chose to keep both current photos.
- 1 January 2027: Final local pair review. Both routes returned 200. Titles, descriptions, one H1, canonicals, six FAQs, new hero and social image, Service schema without FAQPage, and 11 internal body links per language all checked. `--washer` passed 18 widths with 0 failures. Search Console and GPT 6.3 Astra low remained unavailable. Pair remains unpublished.
- 1 January 2027: Owner asked to simplify the packed pages without losing important info, then approved four bilingual cuts. Types disclosure is now Other washer and dryer types / 其他洗衣機及乾衣機種類. Hose sections keep connection and disconnection copy only. Built-in cabinet collection and the separate door/panel fee stay in the types intro, fees, built-in FAQ and quote checklist. Hose FAQ is shorter. Stacked Access no longer repeats the stair-carrying fee line. `--washer` passed 18 widths after the checker and hash updates.
- 1 January 2027: Owner approved a second bilingual simplify. The types disclosure now lists only extra types not already named on the tiles: top-loading, compact and high-efficiency washers; dryer variants; laundry centres and washer-dryers. The narrow-bathroom FAQ now answers yes and keeps the leave-in-place instruction, without repeating the doorway-photo request. Photo instructions remain in the stacked section and quote checklist. `--washer` passed 18 widths after the copy and hash updates.
- 1 January 2027: Owner asked why the closing quote-checklist section was still on the washer pair, then approved removing it. Unique facts moved first: WhatsApp-only remote quotes, floor, lift, stairs and replacement delivery date now sit in How We Calculate Your Quote / 收費計算方式. Empty the drum and clear a path now sit in the stacked section. Built-in cabinet photos stay in the built-in FAQ. Connection and stacked photos stay in those sections. `--washer` passed 18 widths after the checker and hash updates.
- 1 January 2027: After the checklist removal, the recycling cards lost their cream layout because those styles were tied to `.furniture-checklist`. Washer layout rules now also match `.washer-types`. The three recycling cards are restored in both languages. `--washer` checks card background, radius and desktop row.
- 1 January 2027: Owner approved removing Related Guides / 相關指南 from the washer pair. The furniture sell/donate/recycle card and general junk collection-points card did not match a washer enquiry. Recycling and donation destinations stay as inline links in the recycling cards. Fridge and the Appliance parent keep their guide carousels.
- 1 January 2027: Owner asked to recheck the washer pages from FAQs through contact and to fix the hose FAQ. English now says we can disconnect ordinary hoses when that is agreed in the quote. Chinese now says 如報價時已議定，我們可代為拆除一般水喉. FAQ still has six questions per language, then the more-FAQ link and contact. Related Guides and the quote checklist stay off.

### Washer and Dryer Removal competitor comparison · 1 January 2027

Search Console remained unavailable. Compared the current local pair with Hong Kong contractor and official pages on 1 January 2027. Competitor prices, wait times and promises were recorded for context only and were not copied onto the Speedy Move pages.

Sources:
- [Junk Removal HK washing machine disposal, English](https://junkremoval.hk/en/dispose/washing-machine/) and [Traditional Chinese](https://junkremoval.hk/zh-hk/dispose/washing-machine/)
- [Junk Removal HK appliance disposal guide, English](https://junkremoval.hk/en/guides/electrical-appliance-disposal-hong-kong/) and [Traditional Chinese](https://junkremoval.hk/zh-hk/guides/electrical-appliance-disposal-hong-kong/)
- [Moving Master washing machine disposal, Traditional Chinese](https://movingmaster.com.hk/info/washing-machine-disposal) and [English](https://movingmaster.com.hk/en/info/washing-machine-disposal)
- [Moving Master dryer disposal, Traditional Chinese](https://movingmaster.com.hk/info/dryer-disposal) and [English](https://movingmaster.com.hk/en/info/dryer-disposal)
- [Bye Bye Junk](https://www.byebyejunk.hk/) lists Washer & Dryer Removal on a general junk homepage, with no dedicated bilingual washer page
- [HelloToby appliance disposal](https://www.hellotoby.com/zh-hk/%E8%81%98%E7%94%A8/%E5%85%B6%E4%BB%96%E6%9C%8D%E5%8B%99/%E6%A3%84%E7%BD%AE%E5%82%A2%E4%BF%AC/c-%E9%9B%BB%E5%99%A8%E6%A3%84%E7%BD%AE) is a marketplace, not a contractor service page
- Official: [WEEE guidance](https://www.wastereduction.gov.hk/en-hk/waste-reduction-programme/weee-hk), [ALBA FAQ](https://weee.com.hk/hk/faq/), [Fortress removal](https://www.fortress.com.hk/zh-hk/service-removal), [Siemens service rates](https://www.siemens-home.bsh-group.com.hk/zh/customer-service/repair/customer-service-rates)

What Speedy Move already covers well: HK$980 minimum, stacked and tight-space collection, agreed ordinary hose disconnection versus specialist work, no new-machine installation, built-in cabinet collection with door or panel work quoted separately, paid recycling versus free WEEE routes, 18-district coverage, six FAQs and WhatsApp photo quotes.

Gaps that need an owner decision before any copy change:
- Hero support currently names only built-in collection. Titles, H1s and descriptions still name washer and dryer removal. Fridge hero support still names the collection scope.
- Competitors lead with hose disconnection. Our pages keep the agreed-disconnection condition, which should stay unless the owner changes the policy.
- Moving Master and Junk Removal mention draining residual water. Owner confirmed on 1 January 2027 that draining happens only when needed, and the page should not promise it.
- Owner confirmed on 1 January 2027 that Speedy Move can collect the dryer only from a stacked set. The stacked FAQ now says one machine or both can be collected, including the dryer only.
- Official free collection expects the appliance to be disconnected and free-standing. ALBA says it does not disconnect hoses. Our alternatives disclosure already covers this.
- Do not import competitor rates such as HK$250–$450 or marketplace averages. Speedy Move’s published minimum remains HK$980.

### Washer and Dryer Removal Stage 4 review · 1 January 2027

Compared both local pages with Refrigerator Removal, Sofa Removal process wording, the 31 December baselines and the competitor notes above. Titles, descriptions, H1s, canonicals, reciprocal language links, Service schema and the existing social image were unchanged. Item pages do not emit FAQPage; that remains limited to the FAQ routes. Six visible FAQs match in both languages. `--washer` passed 18 widths on both routes with 0 failures. Page-body internal links returned 200. The pair remains unpublished.

Remaining review items: type tiles still reuse older washer photos; Search Console query data is still unavailable; keyboard, hover and reduced-motion checks were not re-run in the browser on this pass. Hero support was later restored to name washer and dryer collection, including built-in models. The hose section, stacked section, quote checklist, hero and social image later received distinct approved photos.
