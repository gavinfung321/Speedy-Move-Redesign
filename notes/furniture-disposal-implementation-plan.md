# Furniture disposal service implementation plan

Use the [approved bilingual Step 3 wording](sub-service-procedures.md#collection-step-3) for collection timing and the advance call. This supersedes earlier timing examples in this plan.

Chinese service page `/zh/棄置傢俬/` · English counterpart `/furniture-disposal/`

**Same URL.** Full-house clearance and multi-item clear-out live on this furniture disposal page — not a separate clearance page.

**Commercial focus.** Lead with whole-property and multi-item clearances. Speedy Move also quotes individual items of any size, including small, lightweight furniture. Give larger jobs prominence through section order and examples.

Use formal Hong Kong Traditional Chinese for published copy. Label work `SEO` or `CRO`. Implement `SEO` first. Hero H1 stays `棄置傢俬服務`.

## Positioning

| Pitch | Role on this page |
| --- | --- |
| 全屋清場 | Lead with whole-property clearances and handover deadlines. |
| 多件傢俬 | Show how to request a combined quote. |
| 單件傢俬 | Quote both large and small items. Ask about dismantling or stairs when relevant. |
| A→B 搬屋 | Quiet link to `/zh/搬屋/` if needed — not a comparison column |
| 清拆還原 | Out of scope here — link `/zh/清拆服務/` only for walls/pipes |

## Page order (visitor journey)

### 1. Hero `SEO`

- [x] Keep 「棄置傢俬服務」 as the single H1.
- [x] Hero support — 為住宅、辦公室及店舖提供上門清走舊傢俬服務。全屋清場、多件傢俬及單件清走均可報價。
- [x] Primary button 「WhatsApp 傳相報價」.
- [ ] Preview hero photo at 390px and 1440px (contrast + furniture readable).

### 2. Collection scope and quote preparation `SEO` + `CRO`

**Page heading** — 從全屋清場到單件傢俬清走

- [x] Place three photo cards directly below the hero. Each card pairs a customer situation with the information needed for a quote.
- [x] Present whole-property, multi-item and single-item jobs in that order. Include a lightweight chair in the single-item example.
- [x] Use the approved SPEEDY images. Stack the cards on mobile and keep the quote details with each image.

### 3. Furniture the team can collect `SEO`

**Page heading** — 哪些舊傢俬可以上門清走？

- [x] Six categories: 梳化、床架及床褥、衣櫃、枱椅、地毯、電器 + catch-all WhatsApp.
- [x] One practical photo tip per card; sibling links where available.
- [ ] Job = scope proof **and** entry for large-item quotes (especially 床架／衣櫃／電器). Keep sibling links; no “only one chair” push.

### 4. How to arrange collection `SEO`

**Page heading** — 上門清走傢俬的流程

- [x] Show four steps covering photos, the quote, scheduling and collection.
- [x] Explain how the crew confirms which items to remove and which to keep.
- [x] Use the furniture-specific process section after the item examples.

### 5. Pricing and quote details `SEO`

**Page heading** — 上門棄置傢俬如何報價？

- [ ] Confirm the indicative HK$980 starting price with Gavin before publication. The local draft uses an approximate figure.

- [x] Explain volume／件數、拆卸、轉𨋢、樓梯、停車距離、是否全屋.
- [x] Quote checklist (send in one WhatsApp):

| 項目 | 報價所需資料 |
| --- | --- |
| 1 | 需要清走的傢俬及雜物相片（全屋另加全景） |
| 2 | 需要拆卸的物品／要保留的物品 |
| 3 | 大廈名稱及街名 |
| 4 | 是否需要轉乘升降機 |
| 5 | 搬運路線是否設有樓梯 |
| 6 | 停車場與搬運位置的距離 |
| 7 | 希望安排的日期或時段 |

- [x] 「WhatsApp 傳相報價」 immediately below.

### 6. Booking FAQs `SEO`

**Page heading** — 常見問題

- [x] Expanded `furnitureFaq()` to 11 depth FAQs (add items, small item + HK$980 reference, dismantle, no-lift/stairs, keep list, 交吉程度, 交吉 date, DIY dump vs paid, vs 清理垃圾／清拆, appliances, booking lead time).
- [x] 「移民／交吉清場要做到甚麼程度？」 — movable clear-out; fixtures → 清拆 link; contract caveat (not legal advice).
- [ ] Confirm separately if a hard minimum charge (beyond the published ~HK$980 reference) should be named.

### Below the fold

- [ ] Rewrite or remove thin「清空服務」marketing and unproven award／回收／捐贈 claims.
- [ ] Keep districts, blog, contact as now.
- [ ] EN `/furniture-disposal/` after ZH ships — same offer, same clearance focus.

## On-page SEO priorities

- [ ] **Price transparency.** Prefer verified 幾件／全屋 scenarios over single-item price tables. Confirm any minimum charge if single-item is mentioned.
- [ ] **First-hand evidence.** Prefer a published HK **clearance** job (district, volume, access) over a one-sofa shoot.
- [ ] **Search title and description.** After body is ready, check and update `content/pages.json`:
  - Title — 香港棄置傢俬服務｜上門清走梳化、床褥及衣櫃｜Speedy Move
  - Description — 需要清走多件舊傢俬或全屋清場？了解香港上門棄置流程、拆卸及通道如何影響報價，並透過 WhatsApp 傳相查詢。
- [ ] **Internal links.** Blog「香港最佳處理舊傢俬的7種方法」; mixed junk →「清理垃圾」; structural work →「清拆服務」; A→B →「搬屋」. Chinese pricing link if available.
- [ ] **Measurement.** Search Console 28 days for this URL: 「棄置傢俬」「全屋清場」「交吉」related queries; WhatsApp clicks after release.

**Competitor references.** PriceRight / 立志 / 港昇 sell item disposal **and** 全屋清場 on one disposal URL. Match that information strategy; do not clone wording. [上善服務](https://sshks.com/furniture-disposal) · [好傢裝](https://deco2hk.com/shop/師傅上門服務/棄置傢俬/)

## Customer enquiries to revisit

### Owner's experience to use in future drafts

- [ ] **Institutional collections.** Use the team's school piano collections as an example on the piano disposal page. For washing machine disposal, the team has collected washing machines from social service centres. Keep these as separate examples.

- [ ] **Fridge removal page.** Shops frequently enquire about fridge collection. Review the commercial use case on `/zh/棄置雪櫃/` when updating that page.

- [ ] **Commercial furniture section.** Describe full office clearances involving heavy wooden desks, office desks that need dismantling, office partitions and safes. Distinguish furniture partitions from fixed alterations when scoping work. The team has also dismantled wall-mounted projection screens, projectors and TV brackets during office clearances.
- [ ] **Building arrangements.** Add one practical reminder to the full-flat clearance card or quote checklist. For larger clearances, customers should contact the management office in advance about lift access and parking or loading arrangements. In office buildings, the team can provide lobby and lift protection when management requires it.
- [ ] **Scheduling.** For office jobs expected to take two or three days, the team often suggests weekend work because lighter lift traffic can make removal more efficient. Present this as an option subject to the building's permitted moving hours.
- [ ] **Potential office case.** A luxury watch company hired the team to remove a heavy safe. Use that specific experience as an anonymous example. Collect the actual access details before developing a longer case study. The equipment, partitions and weekend scheduling above are separate examples of the team's wider experience.
- [ ] **Specialist item page.** On `/zh/棄置桌球枱/`, cover the team's experience dismantling and removing pool tables. The owner reports that tables with a stone bed incur an additional disposal fee because the team uses a different disposal route for the stone. Verify facility acceptance details before publishing any general claim about government refuse points.
- [ ] **Related junk removal work.** See [junk removal planning notes](junk-removal-implementation-plan.md) for warehouse shelving, stock and recurring commercial packaging collections.

- [ ] Review existing coverage of digital pianos, drum sets and other musical instruments.
- [ ] Consider where to explain dismantling and collection of built-in microwaves and fridges.
- [ ] Review where customers can find bicycle collection information.

## Implementation and release checks

- [ ] Edit `content/bodies/6705.html`. Align EN `content/bodies/5195.html` via `copy-rewrite.md` when ZH is stable.
- [ ] Inspect furniture branch of `layoutChineseJunk()` in `lib/home-layout.ts` (haul, new sections, `furnitureFaq()`). Avoid regressions on「清理垃圾」.
- [ ] CSS for scale table mobile labels in `app/globals.css`.
- [ ] Verify section order, districts, pricing links, images. `npm run build`. Gavin review before publication.
