# Cursor handover · Speedy Move Demolition

For sub-service pairs, follow the [shared 10-step procedure](sub-service-procedures.md) alongside this document. Check both languages and state the first outstanding procedure before recommending a stage.

**Resume at 15D-AI-5C-17B — Office Demolition.** The owner wants to review recommended operational and pricing answers before any edits. The [master plan](demolition-implementation-plan.md) owns the phase register, [17A evidence](demolition-implementation-plan.md#17a-office-demolition-audit), remaining work and scroll protocol.

## Paste into Cursor Agent

```text
Continue Phase 15D-AI-5C-17B in the existing Speedy Move Redesign workspace.
Read AGENTS.md, notes/cursor-demolition-handover.md and the 17A findings in
notes/demolition-implementation-plan.md. Preserve all uncommitted work.

Review the English and Traditional Chinese Office Demolition pages, the
Demolition Pricing pair and the relevant main Demolition policies.
Draft recommended answers to all outstanding Office operational and pricing
questions. Use a numbered table with proposed answer, source, and any decision
needed from me. Flag conflicting or unsupported terms. End with a short list
of decisions I can approve together. Do not repeat the entire 17A audit.

Reply in chat only. Stop for my review before 17C. No file edits, screenshots,
Google Drive, deployment, indexing requests or external submissions.
```

## Workspace and references

Open `C:\Users\gavin\OneDrive\Desktop\Speedy Move Redesign` in place. Check `git status --short` first. Other service work may be in progress. Never reset, clean, stash or overwrite unrelated work. Cursor may lack Codex history, Search Console or deployment access. Report missing access and use dated evidence as historical data.

1. Read [AGENTS.md](../AGENTS.md), the [Impeccable skill](../.agents/skills/impeccable/SKILL.md) and [Emil design skill](../.agents/skills/emil-design-eng/SKILL.md). Before coding, read the relevant installed Next.js guide. The current Public Housing reference supersedes older Shop styling advice. Preserve Office-specific safeguards.
2. Resolve pages through [language pairs](../content/language-pairs.json), [body index](../content/body-index.json) and [page metadata](../content/pages.json). Inspect rendered components as well as static bodies.
3. Office sources are [English 12004](../content/bodies/12004.html) and [繁中 9376](../content/bodies/9376.html). Local previews are [EN](http://localhost:3000/office-demolition/) and [繁中](http://localhost:3000/zh/辦公室清拆/). Keep both URLs.
4. Primary design references are [Public Housing EN](http://localhost:3000/public-housing-demolition/) and [公屋清拆](http://localhost:3000/zh/公屋清拆/). Then consult Residential and Main Demolition. Match shared interactions and logo sizing to Furniture Disposal and the homepages.
5. Check the [consistency checker](../scripts/check-consistency.cjs) for existing expectations. Preserve the two original Office snapshots. Avoid routine edits to rules, skills or tests unless a durable decision or measurable expectation changes.

## 17B decision checklist

Prioritise paid work for office tenants moving out, renovating or approaching lease expiry. Help them distinguish loose furniture clearance, fixed fit-out removal and landlord reinstatement. Moving is secondary. Use both languages as sources and identify discrepancies explicitly.

| Topic | What to establish before drafting |
|---|---|
| Pricing basis | Existing standard strip-out estimate is HK$30–40 per sq ft for daytime work with clear loading access and suitable goods-lift use. Confirm area basis, below-500 and partial-job quoting, inclusions, minimums and any surcharges. Never import the furniture minimum or residential starting price. |
| Duration | Preserve the existing bands below. Confirm whether approvals, restricted hours, phased work, specialist trades and reinstatement add time. Distinguish working days from lead time. |
| Landlord scope | Confirm bare shell, restoration to original condition and partial retention. Preserve agreement on retained fixtures, repair depth, filling holes, plaster, flooring, ventilation and redundant pipework. Quote reinstatement against the written list separately. |
| Access and disruption | Confirm responsibility for applications, deposits, nominated trades, lift bookings, protection, loading windows, noise restrictions, weekend work and continued occupancy. Avoid transferring disposal-page policies without evidence. |
| Specialist work | Establish who assesses structural, electrical, drainage, fire, air-conditioning and suspected asbestos work, who arranges documents and who pays. Verify official requirements before publishing technical claims. |
| Commercial terms | Confirm inspection, quotation timing, payments, variations, recycling proceeds, damage, delay, warranty and post-inspection follow-up. Identify who signs, holds registration and provides insurance. Do not promise landlord acceptance or a deposit refund. |
| Close-out and extras | Distinguish progress reports, disposal and completion records, certificates, handover and outstanding repairs. Keep relocation, storage, donation transport and reassembly separately scoped. |
| Proof | Check the source for staffing, project count, contractor details and review attribution. Never infer a contract price, retained fixture or outcome from a photograph. |

### Existing estimate table to reconcile

| Area, sq ft | Standard strip-out, HK$ | Estimated working days |
|---|---:|---:|
| Under 500 | Assess | 1–3 |
| 500 | 15,000–20,000 | 3–5 |
| 1,000 | 30,000–40,000 | 5–7 |
| 2,000 | 60,000–80,000 | Assess |
| 3,000 | 90,000–120,000 | Assess |

The current copy extends 3–5 working days to 500–999 sq ft. Above 1,000 sq ft timing requires assessment. Preserve these conditions alongside the table.

### Quotation prompt for approval

The owner's four existing fields are photos/video, area/plans, address and any relevant instructions/documents. Ask whether to add the handover date as an Office-specific fifth field. The four existing page links opened blank WhatsApp messages at audit.

- **繁中**　你好，我想查詢辦公室清拆及還原報價。① 影片／相片　② 面積／圖則　③ 地址　④ 還原指引／業主文件（如有）　⑤ 交吉日期
- **EN**　Hi, I’d like a quote for office demolition and reinstatement. ① Photos or video ② Floor area or plans ③ Address ④ Landlord’s requirements, if available ⑤ Handover date

Keep sensitive-document guidance beside the upload request. Preserve building, floor, loading route and work-hour details as follow-up questions.

## After approval only

**17C** — Draft the bilingual copy and a retention map showing where every useful fact goes. The 17A H1 proposals were “辦公室清拆及寫字樓還原工程” and “Office Demolition and Reinstatement”. Proposed titles were “辦公室清拆及還原｜寫字樓清拆價錢及工期” and “Office Demolition & Reinstatement Hong Kong | Prices”. These are unapproved. Protect search intent, existing URLs and price conditions. Keep wording direct, avoid 一站式 and reserve question headings for FAQs.

**17D** — Present photographs and verified office reviews for selection. Preserve Central Grade A, approximately 15,000 sq ft / 12 working days, New World Tower, 5,000 / 8, and Kwai Chung K83, 3,500 / 6. Verify provenance before making new claims. Keep the tenant or subcontractor qualification if using commercial logos.

**17E–17N** — Follow the master plan. For local verification run `npm run check:consistency -- --demolition-reference 17` and inspect each REVIEW flag. Measure the actual Office elements when reference selectors return null. Compare both languages at 390×844, 429×944, 768px and 1440×900, including expanded content, stationary and sticky navigation, keyboard focus, hover, carousel, WhatsApp drafts and final contact. Use DOM measurements without screenshots. Report any untested behaviour.

Only an explicit owner request authorises release work. Follow the maintained release tooling and verified current record. Stop on unexplained drift or a concurrent promotion. Never publish the working tree, force a smaller review, reuse historical approval files or submit URLs without authorisation. Finish phases 18–21 before considering the deferred gate service.
