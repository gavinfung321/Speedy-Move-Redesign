<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## All sub-services — mandatory workflow

Follow the [shared 10-step procedure](notes/sub-service-procedures.md) for every sub-service pair, including Moving, Demolition, new services and revisits. Check both languages and report the first outstanding procedure before recommending or starting work. Stage 1 is procedure 4. Require recorded evidence for 1–3 first. Apply family instructions for layouts, business terms and additional checks.

## Furniture sub-services — current design reference

For the nine English and Traditional Chinese pairs in the [furniture sub-service implementation plan](notes/furniture-sub-services-implementation-plan.md), follow that plan before editing. Use the latest local Sofa Removal pair in content/bodies/8395.html and content/bodies/10683.html and its responsive rules in app/globals.css as the design reference. Compare rendered pages in the matching language. Use the target service's own policies, evidence, links and SEO settings.

For those pairs only, this plan takes precedence over older layout directions below, including references to ten services or 20 pages, four steps, quotation checklists, question headings and earlier card layouts. Use three steps without a checklist link, concise descriptive headings, alternating service sections, compact disclosures and responsive recycling cards. Preserve business conditions and all applicable verification and release safeguards. Leave the parent pages and other service families under their own rules.

Work locally on one bilingual pair at a time. Record progress and outstanding checks in the plan. Publication and IndexNow each require separate approval.

For every furniture sub-service pair, including revisits, follow all 10 procedures in the shared plan. Before recommending or starting a stage, check the records for both languages and name the first outstanding procedure. Stage 1 is procedure 4. Verify that procedures 1–3 have documented evidence before starting it. Reuse current evidence, flag gaps and refresh stale findings. Run 8 and 9 after each implementation stage and record results under 10 after owner review. Never infer completion from a stage label alone.

## Optional structured data (15D-AI-4B-8)

Use the approved /wp-content/uploads/speedy-move-home-share.jpg for every LocalBusiness, including nested providers and authors. Preserve separate article and social images. Omit priceRange and postalCode. Keep original Hong Kong publication timestamps with seconds and +08:00 in content/blog-posts.json and emit them unchanged in BlogPosting.datePublished. Verify source timezone on import. Never substitute deployment time or invent modification dates. Run the full --ai-search audit and check visible dates and article ordering after catalogue edits.

## Business structured data (15D-AI-4B-4A–4E)

Use businessSchema from lib/site.ts for both homepages, all Service providers including Demolition, and BlogPosting authors. Define one complete LocalBusiness per such page with the stable /#business ID, verified name, PostalAddress, contact details, logo, social profiles and Hong Kong service area. Reference that same entity by ID for the article publisher. Never rely on an entity defined only on another URL. Keep translated descriptions and existing article dates, images, breadcrumbs and service scope intact.

Run npm run check:consistency -- --ai-search against all localhost sitemap pages after schema changes. Check nested objects, conflicting definitions and unresolved business references. Keep the independent expected fields in scripts/check-business-schema.cjs in sync only with verified business changes. Compare visible content and metadata before release. Report local checks separately from Google Rich Results Test results and subsequent Ahrefs crawls.

## WordPress migration safeguards (15D-AI-4B-3C–3G)

Run `npm run check:consistency -- --wordpress` on localhost after changes to routing, sitemaps, article consolidation or language pairs. Preserve the published history in content/url-checklist.csv. Check both slash variants, query parameters, final anchors, canonical URLs and reciprocal language alternates. Investigate inventory differences before changing expected counts.

Keep historical aliases in content/wordpress-redirects.json and resolve both forms directly to the final localised destination with one 301 before slash normalisation. Keep the four known legacy XML aliases pointing directly to /sitemap.xml. Only current canonical pages belong in the sitemap. Retain deliberate 404s for discontinued feeds and unrelated archives. Reject malformed path encoding with 400. Never redirect arbitrary unknown URLs to a homepage or service. Use evidence for spelling corrections and preserve the original archive language.

## Permanent deployment policy for all releases

Use affected-page verification only. There is no full-site release mode, blanket page discovery or full asset review during deployment. This applies to preparation, the hosting build, staging, review, promotion, live verification and retries. This policy supersedes older deployment instructions throughout this project. Separate diagnostic, migration, schema and IndexNow tasks are outside the publication process.

Aim for less than 60 seconds of automated processing from staging through verified publication. Report elapsed time and approval wait separately. A missed target calls for a timing review. Never skip a safeguard, silently drop a route or treat a timeout as success.

- Work locally until publication is authorised. For "go live", use one guarded deploy:prod session with the verified base and approved paths. It already prepares the isolated copy, runs the build gate and offline evidence checks, stages, and reviews. Avoid a separate preparation or review pass unless explicitly requested or needed to resolve a failure. Use --stage-only only for a separately authorised unaliased upload.
- Inspect the automatic scope before upload. Never start a sitewide audit or fetch every page for discovery automatically, even for app/globals.css. If scope is uncertain, stop before upload, identify the file and isolate the change where possible. Never force a route list. For routine wording, markup, FAQs and headings check affected owners and translations. For service layouts keep CSS under an existing unique article.service-page:has(.service-name-types) wrapper with a literal marker in both item bodies. A narrowly scoped sofa alternatives block is also supported. The script checks both trees and rejects uncertain ownership or global changes. Keep unrelated styles separate.
- For focused releases reuse the reviewed immutable candidate only within its verified digest and independently approved plan. Recheck the production baseline and candidate fingerprints. Use changed-link checks only with matching baseline evidence. Verify protected files and asset changes as described below. Do not add a standalone Demolition crawl. Review shared changes using the consumer rules below.
- Inspect the actual differences before supplying approval to the session. Preserve the promotion lock, rollback copy, identity checks, live comparison, SEO and review checks, Search Console verification and verified record. Keep IndexNow separate. Do not restart a successful audit merely to report its result.
- For routine go-live requests prepare the independent JSON plan before staging. Use `npm run deploy:prod -- --session --plan <absolute-plan-path> <verified-base-folder> <approved-relative-source-paths...>`. The plan only checks expectations. Inspect the saved review and scope before entering approval. Never pipe the suggested approval back automatically. Unexpected changes require a new review.

### Finishing edits to scripts/check-consistency.cjs

Treat the checker and its reviewed fingerprint as one task. Before editing, check for concurrent changes and save the starting diff. Coordinate overlapping edits. After the last edit, review the complete change since the recorded version, including any other edits to the checker. Local audits remain read-only and report a stale fingerprint even if the page checks pass.

For a reviewed checker change, use `npm run test:release -- --approve-checker <recorded-hash> <reviewed-hash>` with the two exact SHA-256 values you inspected. Never pipe computed hashes into approval. This updates only the checker entry and runs offline release tests. It rejects concurrent edits, stale approvals and other mismatched tools. Review and reconcile other tooling separately first. If the command fails, inspect the lock and test output before retrying. Do not remove a concurrent review file or reset the lock.

Rerun the affected local checks and confirm `npm run test:release` passes before marking the edit complete. A subsequent checker edit requires a fresh review. None of these steps authorises staging or publication.

## Isolated release safeguards (15D-AI-4B-26 and 28A–28F)

Never stage a release by temporarily replacing maintained workspace files, even with a backup or a finally block. Keep candidate-only catalogues, styles and tools in the isolated copy. If another release is using shared files, wait for it to finish and recheck the verified base and file hashes before preparing a new candidate. Do not overwrite concurrent edits. If a selected file mixes unrelated work, stop preparation until its isolated diff can be reviewed.

For the removal-order guides and UBW services, run `node scripts/check-order-recovery.cjs` before and after release preparation and against the prepared folder with its absolute path as the argument. A missing guide, partial catalogue, stale service title or missing menu blocks the four-page release. Preserve an independent local checkpoint of approved unpublished edits before release work. Never deploy a checkpoint directly.

Run release commands only from the maintained workspace. Never publish the working tree, reuse a random temp folder, invoke direct Vercel upload or promotion, or run deployment commands from a historical snapshot. Local controls cannot restrict a Vercel owner. Do not change hosting settings, upload, promote, roll back or submit URLs without the corresponding owner authorisation.

1. Use ~/.speedy-move/releases/current.json for the last verified deployment, folder and source hash. Before its first creation only, use scripts/release-source.json and ~/.speedy-move/releases/candidate-3NvzaB for dpl_3BNaw693X11MrhpEzTy5ASc8SqKo. Retain the last good release and its predecessor unmodified. Never choose by timestamp. Stop on a mismatch, missing history, interrupted promotion or unexplained lock. Investigate the actual live alias before recovery.
2. Routine release preparation automatically checks local test evidence. Run `npm run test:release` or `npm run check:consistency -- --release-safeguards` for a standalone offline preflight after tooling changes. Both commands use the same signed local results. Do not separately run the raw Node test suites on routine edits. The workflow, asset and IndexNow tests rerun by group when their verified inputs change or evidence is missing or invalid. Keep the suite counts and input lists in scripts/release-tests.cjs aligned with any test changes. Never reuse a failed or incomplete run. Always verify the actual release files, identities, exact approved changes, rollback and live checks independently. Use the test counts in scripts/release-tests.cjs. The standalone full asset diagnostic is outside the release sequence. Run it only on explicit request. The 11-file regression must fail closed. Do not bypass the build gate with next build or prebuilt deployment.
3. Run npm run release:prepare -- <base-folder> <approved-relative-source-paths...> locally. Use forward slashes. The script overlays the reviewed package and release tools automatically. Inspect the actual diff, including tooling. Build only in a separate disposable copy, keeping dependencies and build output outside the release snapshot. For approved public changes first copy the verified base into a fresh folder, apply only reviewed asset changes there and update only corresponding scripts/release-assets.json entries after comparing bytes. Protect ownership and key files. Update only reviewed hashes in scripts/release-tools.json using fingerprints from scripts/check-build.cjs after reviewing the underlying changes. Never reset a lock to clear a failed test.
4. Only when authorised, npm run deploy:prod -- <base-folder> <approved-relative-source-paths...> repeats preparation, checks production identity and stages an unaliased candidate for automatic review. For an approved asset-only release pass --assets-only in place of source paths. Keep the resulting deployment receipt and exact folder under ~/.speedy-move/releases. No upload command promotes or sends IndexNow.
5. Run npm run release:review -- <deployment-id>. The guard verifies project, immutable URL, production target, readiness, base, tooling, sitemap, canonicals, internal links, anchors and assets in scope. Inspect the saved report against the approved changes and actual old and new content. Compare metadata, schema, links, media, copy and body markup across the automatically selected scope below. Script payloads and style blocks are excluded. Review CSS, runtime behaviour and dynamic reviews separately. Never silently ignore review changes. npm run release:candidate -- <origin> alone does not authorise promotion.
6. Independently prepare a JSON plan mapping each approved route to its exact sorted changed fields, for example {"/furniture-disposal/":["copy","markup"]}. Use {} for no rendered differences. Never auto-approve detected differences. Only after release approval run npm run release:promote -- <deployment-id> <review-digest> <plan-file>. This rechecks the deployment and differences according to the automatic scope below, promotes the verified ID, tests production again and records the release only after success. Review changes require a fresh review digest. Do not reuse stale reports.
7. Confirm the verified record and current.json, run npm run check:consistency -- --verification and confirm Search Console account access separately. npm run release:verify is a read-only production recheck. If promotion or live verification fails, stop notification and inspect production. The previous record stays intact and is not proof of an automatic rollback. Check the rollback candidate with its matching approved asset inventory before any authorised rollback and verify the live site afterwards. Keep IndexNow separate.

### Automatic release scope (15D-AI-5C-10R)

For routine text-only changes, always check both mobile and desktop in the candidate browser. Reuse that layout result only for the same reviewed deployment when the isolated tree comparison proves ordinary text edits in existing HTML bodies or recognised sections, a fresh baseline matches the staged fingerprint, rendered changes are limited to copy and markup, and complete candidate HTML fingerprints bound to the approval match all affected live pages. Keep both live browser language switches, fresh server checks, headings, FAQs, links, media, the exact plan, identity and rollback checks. Missing evidence or live HTML differences require the normal browser checks. Never use a caller-selected mode to suppress checks.

For an authorised publication use `npm run deploy:prod -- --session <verified-base-folder> <approved-relative-source-paths...>` from the maintained workspace. This stages the isolated build while starting a local browser, then runs the normal review. It never promotes on its own. Follow the review and JSON approval instructions below. No input or blank input leaves the candidate unpublished. Never use this command for local-only work. Keep IndexNow separate.

Focused reviews also support description-only catalogue edits on existing homepages and core or item services, optionally alongside recognised body edits. The actual comparison determines ownership and both language routes. Candidate and live each fetch fresh HTML for their own checks. After promotion, at most two retries are allowed for a focused audit where each page exactly matches the approved candidate or the previous production snapshot. Recheck the alias and repeat all live checks. Other mismatches or failed checks stop recording.

To resume an already staged release without rebuilding use `npm run release:review -- <deployment-id> --session`. This runs the same review and keeps a local browser open for up to ten minutes with fresh contexts for each audit. Only after inspecting the saved report and receiving publication approval, enter a JSON line with `id`, the approved `digest` and the absolute independently prepared `plan` file path. The normal promotion guard runs in a new process. Enter a blank line to end without promoting. Separate review and promotion commands remain available.

Keep the public file list intact when packaging. Reject missing, extra or mis-cased files in the isolated package. A filename check does not require reading every image. Check ownership keys on each pass. Compare the approved asset manifest with the verified rollback manifest locally. Hash and decode new or changed assets before upload. The hosting build verifies the packaged names and protected files. Candidate and live checks fetch protected files, changed assets and newly referenced media or downloads. Compare references separately for each affected URL against the fresh pre-promotion baseline. For a new page or missing evidence, check references on that affected page. Do not download unchanged assets just because they appear in a shared footer or on another edited page. Never copy local proof keys to hosting.

Use the existing Vercel credential for read-only identity checks, with the authenticated CLI when no token is configured. Upload and promotion remain guarded CLI actions. During staging only prefetch a baseline for scope resolved from source. Always recompute scope and compare fresh production fingerprints at review and promotion. Timing reports are diagnostic only.

Keep the isolated commands and approval steps above. The gate compares the actual candidate tree against the verified rollback folder. No user-supplied mode or route list can force a smaller review. Check the report's mode, routes and changes before approving. After a tooling or source change prepare a fresh candidate and review digest.

- Focused mode checks the union of all changed page bodies, including the root homepage, their reciprocal translations and any standalone pages. Use the isolated catalogues and unique body IDs. The dedicated homepage process, Junk Removal sections, Appliance Removal steps and narrowly matched homepage pricing text in scripts/release-scope.cjs can also qualify. The exact reviewed 15M residential transition also qualifies when all eight changed source and manifest fingerprints and the production parent match. A caller cannot narrow the scope.
### Representative checks for shared components

- Edit the component once. The same change applies wherever it renders. Derive the verification set from the source diff, never from a hand-picked route list. Use the union of the required examples, directly changed page owners and their translations. Repeat checks on the candidate and live site at 390 and 1440 pixels.
- For supported primary navigation labels and paired internal links, menu and enquiry accessibility labels, floating WhatsApp labels and selected control sizing rules, use the homepages and Furniture Disposal in English and Traditional Chinese. Open and close the mobile menu. Verify the desktop menu, localized links, WhatsApp destination and usable control sizes. Preserve language-switch behavior.
- For recognized changes to existing shared CSS values, check furniture tiles on Furniture Disposal, guide grids on the homepages, Furniture Disposal and blog indexes, and FAQ summaries on the homepages, Furniture Disposal, FAQ pages and sell/donate/recycle guides. Include both languages. Check that each expected example actually renders.
- New component variants, changed menu hierarchy, event handlers, language routing, external targets and unclassified styles need a tested ownership rule. Keep the existing checks for approved service-specific CSS. Do not use a full-site fallback.
- Edit the shared footer once in components/site-footer.tsx. For literal label or paired internal URL changes in the existing Home, Contact and Terms links, check both homepages and both Furniture Disposal pages at 390 and 1440 pixels. Verify the footer labels, links, language switches and destinations. Include direct body and supported section edits and their translations in the same review. A footer-only change needs four representative pages even though every page renders the component. Changes to layout, language logic, external URLs, styles or other components need proven scope of their own. Never fetch the whole catalogue for discovery. If ownership is unclear, isolate the edit or add a tested ownership rule before upload. Never substitute a caller-selected list.
- Review both languages even for a one-file edit. Run targeted local UI checks without screenshots. Check all affected snapshots, metadata, structured data, WhatsApp links, asset references, internal links and anchors and both homepage switches. For routine focused releases, compare outbound hrefs per source page against the fresh pre-promotion production snapshots matching the staged baseline. Fetch only added or changed destinations, including changed fragments and query strings. Retain all link fingerprints, path membership checks, anchors on audited pages and asset checks. New routes and pages without matching evidence retain normal destination checks for those pages only. Repeat the comparison against the same pre-promotion baseline on live verification and retries. At promotion recompute the scope, source and rollback hashes, production identity, both candidate and baseline page fingerprints and exact plan. Reuse only the matching candidate review for that immutable deployment. Repeat the focused audit against production before recording success. Stop on any mismatch.
- There is no environment flag or approval path to enable a full-site deployment audit. Do not request a sitewide audit when a change cannot be classified. Resolve its ownership first.
- Retain the missing-file regression, Google and IndexNow ownership, sitemap membership from the XML document, both homepage switches, exact plan and digest, production identity, rollback and live comparison. Do not fetch every URL listed in the sitemap. Keep IndexNow separate.
- The root language switch must resolve /, /index and /index/ to /zh/首頁/ with the label 繁體中文. The Chinese homepage returns to / with EN — English. Check server markup and the browser without screenshots. Never add /index/ to the sitemap or normalise a wrong href away in the comparison.

## IndexNow after isolated releases (15D-AI-4B-9)

- Phase 15D-AI-4C-2B through 2D. Fingerprint English and Traditional Chinese Google review ages by their stable datetime. Keep review text, reviewer, posting date, links, images, metadata and ordinary dates sensitive to edits. Do not alter displayed reviews. Preserve the append-only ledger. The locked indexnow-legacy.json maps verified original hashes to version 2 for the existing release only. Never regenerate it from unchecked live content or reset history to clear pending URLs.
- For explicit URLs run npm run indexnow -- --dry-run with those paths only. Verify the recorded release, production identity, ownership key, sitemap membership and each requested live fingerprint against the same path on the immutable deployment. Never expand explicit paths to a sitewide audit. Expect zero pending on an unchanged release after successful submissions. Investigate discrepancies before sending. Ahrefs warnings alone do not justify resubmission.

- For bulk sitewide submissions or an explicit sitewide audit run `npm run check:consistency -- --indexnow` from the maintained workspace for offline tests and a GET-only production dry run. It never submits. The public key file must contain the key alone, without a newline. Include the corrected file in isolated builds. The legacy live newline is reported during dry runs and blocks real submissions.
- Keep production promotion and notification separate. Verify the candidate first, promote only an approved release and complete the live checks below. Then run the IndexNow step from the maintained workspace with the promoted Vercel ID, even when the isolated deployment folder omits scripts. Never send preview or localhost URLs. The guarded deploy:prod command does not run IndexNow.
- Preview selected paths with `npm run indexnow -- --dry-run /moving/ /zh/搬屋/` or use --demolition for the bilingual family. Use the live sitemap for active canonical pages. Review intentional removals and redirects separately. Never submit the five retired category archives as active pages.
- Only after explicit submission approval use `npm run release:indexnow -- --submit --deployment=dpl_REPLACE /moving/ /zh/搬屋/` with actual changed paths. Use --all instead of paths only for an approved catch-up or sitewide release. The first run has no baseline. Later runs skip unchanged fingerprints. Review dynamic content before sending. A deployment alone does not authorise IndexNow.
- Real sends verify the production alias, ownership file and selected pages. Keep the local ledger at ~/.speedy-move/indexnow/history.jsonl across releases. Use one release machine. Inspect batch entries and timestamps. HTTP 200 means received and 202 is pending verification. Neither guarantees indexing. Respect Retry-After on 429. Investigate interrupted attempts and stale locks before retrying. Never erase history to force a resend.

## Phase 15D-AI-4C-3 bilingual schema checks

Keep both homepage business types on one https://speedy-move.com/#business entity with LocalBusiness and Organization, all three official sameAs profiles and the approved localised description. Keep Service providers and BlogPosting authors as LocalBusiness only. Do not create a separate Organization.

On /faq/ and /zh/常見問題/ use FAQPage for the existing #page entity, with its language, canonical URL, WebSite reference and separate breadcrumb. Derive all 15 questions per language from the same source as the accordions. Run npm run check:consistency -- --ai-search across the full localhost sitemap and check exact question and answer order, duplicates and unintended changes elsewhere.

## Google Search Console ownership

Do not run the separate Demolition image crawl automatically during staging, review, promotion, live verification or IndexNow. Keep it available on explicit request only. Retain normal checks of referenced assets, local byte verification and the missing-file regression.

Keep public/google742f32473356b21d.html unchanged in every release, including isolated builds and rollbacks. Check its exact contents before publishing. Run npm run check:consistency -- --verification after deployment. The production root URL must serve the original file directly with HTTP 200 and no redirect. A successful file check alone does not confirm Google account access. Never replace or remove ownership tokens without explicit owner approval.

## Paired English and Traditional Chinese pages

- For Traditional Chinese disposal pages, use 查看服務收費 linking to the Chinese pricing route in `content/language-pairs.json` (`/zh/收費/`). Check shared and inline pricing buttons. A successful HTTP response alone does not verify the language. Run `npm run check:consistency -- --process-audit` to check the paired disposal pages.

When editing either language, use `content/language-pairs.json` to find its counterpart and apply the equivalent change in the same task unless the user requests a language-specific edit. Keep service details, pricing, section order, layouts, calls to action and relevant metadata aligned. Adapt wording and line breaks to each language, and use the corresponding localised link destinations. For shared sections, check both rendered routes before duplicating an edit. Verify the affected content on both pages and check desktop and mobile for visible changes. If there is no counterpart, flag it.

## Speedy Move typography and colour consistency

On the two main Furniture Disposal pages use the 6AA hover rules below. Preserve visible keyboard focus and the existing pricing button and category treatments. Test actual pointer hover after transitions settle in both languages, including pricing, expanded FAQs, inline links and linked text inside cards. Check computed colour, background and decoration as well as keyboard focus.

Do not introduce underlines on hover anywhere on Speedy Move, in either language. Use established brand colours for hover feedback, preserve visible keyboard focus outlines and respect reduced motion preferences.

For English and Traditional Chinese UI, match the established equivalent component on a current service or district page. Reuse shared styles and tokens from app/globals.css for font family, size, weight, line height, text, links, buttons, icons, borders, backgrounds and interaction states. Use the established language-specific font stack. Do not introduce new fonts, colours, tints or page-specific variants without explicit user approval. Use spacing and the existing type hierarchy to distinguish elements. Check contrast and compare computed styles with the reference component before sign-off.

## Service content decisions (15D-AI-5C-11F)

For all collection and disposal pages, including the homepage collection process, use the [approved bilingual Step 3 wording](notes/sub-service-procedures.md#collection-step-3) when drafting or updating the page. It supersedes earlier arrival wording and separate advance-call steps. Keep homepage timing at body weight and preserve service-specific eligibility, timing and access conditions. Moving and demolition follow their own procedures.

Maintain this policy here. For routine edits run the applicable checks. Change instructions only for durable decisions, design skills only when their workflow changes, and tests only for new or changed measurable expectations. Follow explicit owner requests. No automatic four-file updates.

1. Record the page purpose and preferred paid enquiry before drafting. Prioritise public housing reinstatement and residential or rooftop removal enquiries with government correspondence.
2. Plan the shortest useful journey from scope and price to evidence, next steps and contact. Keep service-specific exceptions near the decision they affect.
3. Give each section one job. Use friendly, direct Hong Kong wording. Skip filler introductions and repeated photo instructions. Keep each FAQ to one genuine question.
4. Assign one owner per search intent. Keep 天台屋清拆 prominent inside /zh/清拆僭建物/ and its English counterpart. No separate rooftop route or rooftop article under this plan.
5. Check existing guides and demand first. Reserve detailed public housing handover guidance and Buildings Department order procedures for two potential bilingual guides. Link both ways once available. Keep essential answers on services. This does not authorise publication.
6. Map each useful fact to keep, simplify, merge or relocate with a destination. Never remove facts in anticipation of unpublished guides.
7. Preserve prices, units, exclusions, eligibility, timing and who signs, holds registration and carries insurance. Distinguish furniture minimums from demolition and preliminary estimates from professional fees. Never promise official acceptance.
8. Use short localised WhatsApp prompts. Ask for photos, estate or location and deadline, with size for housing and optional redacted checklists or letters where relevant.
9. Separate documented work from illustrative scenarios. Verify any official guidance before publication.
10. Capture dated Search Console queries and landing pages before restructuring. Protect established URLs, titles, H1s and successful answers unless specifically reviewed.
11. Compare both languages for equivalent scope, order, conditions and destinations. Run npm run check:consistency -- --service-strategy for these two pairs. Review advisory findings individually. Revise protected expectations only with approved changes.
12. Review each section and the whole journey against Furniture Disposal and the homepages. Use the targeted rendered tests below after UI edits. The offline content check cannot verify layout, tone or factual accuracy.

### Demolition design reference (15D-AI-5C-15N)

Follow the [ten-pair implementation plan](notes/demolition-implementation-plan.md) for phases 12–21. Public Housing Demolition in the matching language is the primary visual and interaction reference from hero through contact. This takes precedence over general service references for demolition. Use Pricing for detailed table conventions only. Preserve intent-specific ordering for the main directory, pricing, project and FAQ pages and keep specialist policies separate.

For each pair run npm run check:consistency -- --demolition-reference PHASE with its number from 12 through 21 alongside its focused tests. Use all only for an explicit family review. Never attach this comparison to routine deployment. Review each difference and unmeasured target, document justified exceptions, and compare actual keyboard, hover, touch, sticky navigation and carousel behaviour. Record evidence and update the register after each milestone. A reference change requires independent review. No automatic publication.

### Demolition scroll review (15D-AI-5C-13T)

Apply this review to each of the ten Demolition page pairs as it comes up for work. Check only the affected pair during a focused task. Include the findings in the initial review, before and after layout or content changes, and at pre-release sign-off.

1. Measure English and Traditional Chinese separately on localhost without screenshots. Use the same viewports before and after (390 × 844, 429 × 944 and 1440 × 900). Wait for fonts, reviews and image dimensions to settle. Record total page height, maximum scroll distance and the tallest sections with disclosures closed.
2. From the top, measure the minimum scroll needed to read the first useful price and scope, see relevant project evidence, reach the quote action and find final contact details. Report pixels and equivalent viewport heights. Count visible targets as zero. On Pricing, FAQ and Projects use the relevant rate, answer or example as the primary target. Mark absent targets explicitly. Distinguish measured distances from actual visitor behaviour.
3. Test the same journey using sticky navigation, shortcuts and the floating WhatsApp control. Verify that headings, prices, links and controls remain visible above or below fixed elements. Expand the longest relevant pricing, scope and FAQ answers individually, measure extra height and check the return to the next action. Test carousel access to remaining examples.
4. Report the largest avoidable scroll costs and recommend specific edits before sign-off. Check repeated copy, oversized photos, stacked examples, empty gaps and hidden actions even when layout checks pass. Preserve useful details, readable type, touch targets and visible price conditions. Explain necessary extra length. Avoid arbitrary page-height limits.
5. Include a compact comparison by language and viewport with changes in distance to key decisions, expanded-state findings and any unresolved issues. Flag missing baseline measurements instead of estimating savings.

## Targeted localhost testing

For routine local edits, choose tests by the actual scope of the change. This takes precedence over older UI instructions requiring blanket checks for every edit.

- For isolated copy or styling edits, check the affected pages and applicable language pairs. For visible changes, verify mobile and desktop without screenshots using DOM measurements and the relevant breakpoints.
- For Junk Removal, run `npm run check:consistency -- --junk` on both language routes. For other services use the closest focused checker or direct route checks.
- For shared components, check the changed behaviour on affected pages and representative consumers of each distinct layout and language. Include the relevant homepage and Furniture Disposal references where they share that behaviour.
- Run the full `npm run check:consistency` for major sitewide changes, explicit requests or evidence of wider regressions. Expand focused checks when a failure indicates broader impact. Report what ran, unresolved findings and any unverified scope.
- This scope applies only to local UI testing. Keep specialised schema, migration, verification and IndexNow requirements. All isolated deployment safeguards, approval gates and mandatory release checks remain in force.

## Project-wide UI review

### Whole-page service review before sign-off

- On both homepages centre customer reviews (including arrows), the eight item tiles and the contact section at a 1,088px maximum. Match the centred introduction to the 896px contact and map layout. Ask for item photos or video, district and preferred collection date for a free quote. Omit business hours and booking disclaimers here. Measure the actual carousel, pinned reviews, tiles and paragraph. Retain two tile columns below 768px, four above, and the existing mobile review carousel. Verify the approved category layout for each route independently.

- Start with both rendered routes and the closest approved service pair. Inventory every section from hero through footer, including shared blocks. Compare the section order, process and price headings, customer actions, reviews and localised links. Record missing sections and explain intentional differences. Check the normal customer request against owner-confirmed policies and remove template assumptions from proposed copy. Read the page in sequence for repetition, including expanded FAQs and the final quote.
- At 1440px compare the checker's section width report against the reference. Measure actual grid and photo/text edges as well as their wrappers. Inspect narrower breakpoints for wrapping, stacking and alignment. On both carpet routes centre the type cards, fitted removal, office and recycling rows at min(1088px, viewport minus 32px). Preserve distinct widths for FAQ, category grid, area banner and contact block.
- Only for cross-service layout changes or explicit width audits run `npm run check:consistency -- --width-audit` for a cross-service inventory of heading sections and left/right margins at desktop, tablet and mobile widths. Compare each service family separately before deciding which widths need changing.
- On both Furniture Disposal pages centre the clearance cards, office furniture section, restaurant case study, award banner, recycling options and alternative disposal row at a maximum of 1,088px with at least 16px side margins. Measure each row and its wrapper independently. Preserve the 768px office comparison, service-area background and the approved category layout for each route. Audit similar sections on other services before proposing any further width changes.
- Centre the bicycle type section and its three-card grid at the same 1088px maximum as the carpet cards. Verify both outer edges against the process section in both languages.
- For each future service review, include both routes in the audit and add assertions for approved section widths and any missing or inconsistent content found. Recheck every section after edits. Report automated results separately from editorial judgements, intentional exceptions and unverified items. Compare production with the approved local version after an authorised release.

### Cross-page consistency before sign-off (Phase 5E-2A-10I-12H-10)

- For homepage, Furniture Disposal or shared UI changes, follow the targeted localhost testing policy. Check the affected routes and applicable references at 320, 390, 430, 768, 1024 and 1440px. Resolve failures, inspect every REVIEW result and disclose remaining exceptions. The checker uses DOM measurements without screenshots. It supplements the section-by-section review below.
- Compare equivalent components across page types as well as languages. Check heading and body styles, numbering, pricing, photo crops, reviews, card fields, link alignment, hover and keyboard focus, carousel controls, expanded FAQs and the transition to the next section. Reuse shared components where possible. Check actual visible content and mobile reading order even when selectors and counts match.
- Keep reviews directly after pricing and before the item grid. On homepages place the catalogue directly after the tiles, put donation inside the FAQ and follow FAQs with guides. Keep service-specific catalogues after service FAQs. Preserve the homepage service overview and story, disposal case studies and final quote checklist. Review selections, guide topics and approved photos may differ.
- Guide cards share a category, title, short preview and bottom action. Only the action changes text colour on hover. Preserve image interaction and use the same mobile carousel behaviour.

### Mobile service cards, reviews and guides (Phase 5E-2A-10I-12H-11)

- Include 431px alongside the six widths above. Check mobile entry and desktop-to-mobile resizing. Measure from visible content edges so adjacent padding and margins do not double the intended 40px gap. Keep separate spacing for banners, fades and embedded media.
- Below 768px use a two-by-two homepage service grid with compact summaries, equal row heights, aligned actions and a single whole-card link named for its service. Keep the longer desktop descriptions. Use the approved sofa removal photo for the furniture service.
- Below 880px keep three recent and three pinned homepage reviews in one swipeable row with circular arrows. Preserve pin markers and full review controls. Check the three pinned cards return to their own row on desktop. Furniture disposal keeps its three selected reviews.
- Below 768px centre guide arrows vertically on the actual image. Use 40px round controls, dark 16px arrows and a near-white background. Test visibility, unobstructed hit targets and navigation in both directions. Check the fallback before scripts initialise.

### Mobile content and wrapping review (Phase 5E-2A-10I-12H-12)

- Check the rendered order within shared process sections on both language routes. On the main furniture disposal pages below 800px, show the heading, all four steps, the quotation checklist link, then the photo before pricing. Keep the desktop photo beside the steps. Verify actual element bounds because CSS grid placement can override source order.

- Include 360px, 375px and 438px in the localhost checks. Verify the visible service summary and CTA at each width. Keep one useful example or scope detail per mobile card, preferably in two lines. Retain full descriptions and descriptive links on desktop. Check for duplicate or missing text and avoid clipping or shrinking type.
- Inspect actual line endings. Keep brand names and WhatsApp button labels together. At very narrow widths stack furniture disposal hero actions and check both fit. Allow natural two-line item and service labels when the words remain intact. Continue flagging isolated words in sentences and longer headings.
- Use the same thumbnail for the same guide across the homepage and furniture disposal page. Check both languages against the approved image. Review intentional artwork changes before updating individual media fingerprints.
- Review changes to the protected metadata, H1, links, media and category markup against `scripts/consistency-baseline.json`. Update only intentionally changed fingerprints after checking the underlying differences and obtaining approval for the content change. Never replace the baseline just to pass a test.

On both homepages align the service-area content with About Speedy Move at mobile, intermediate tablet and desktop widths, including 1116px. Keep the skyline and fades full width. Link the pricing summary directly to the localised furniture pricing guide and the general service prices, avoiding jumps to equivalent summaries. Keep primary WhatsApp buttons in the hero, pricing and contact sections. Omit a repeated button beneath the process and use an orange text link for donation transport enquiries.

On both furniture disposal pages keep the quotation checklist link directly below step 4, aligned with the step text, using the same responsive font size and line height with a minimum 44px touch target. Centre the adjacent photo against the steps including the link. On both homepages keep 16px between the pricing links and WhatsApp button, measured from the rendered elements. Use the deep orange link colour (`--text-link`) for the three homepage clearance icons and the three furniture disposal outcome icons. Keep the 14 homepage categories and the four Furniture Disposal categories.

Compare equivalent sections against the current homepage in each language before sign-off. At mobile, tablet and desktop widths and either side of layout breakpoints, compare computed font family, size, weight, line height, letter spacing, colour, list indentation and gaps. Include bold labels and generated step numbers. Match the furniture disposal process heading, steps and numbers to the homepage using the same CSS rules. Keep the service H1 independent. Measure the photo against visible text lines and check stacked reading order. Proactively flag unexplained differences even when the layout fits without overflow.

Preserve the shared service-area photograph’s top and bottom fades at every width in both languages. Keep the horizontal shading behind the text independent of the vertical image mask. Check the computed `::before` mask and background on both homepages and representative service pages at 320, 390, 767, 768, 981, 1023, 1024 and 1440px. Verify transparent edges, an opaque centre and readable text across breakpoint transitions.

Check for visual inconsistencies within every individual section as well as across the full page on both language routes. A passing overflow test alone is insufficient. At desktop, tablet, 390px and 320px, check the hero through the footer, including embedded and shared sections. Compare actual heading and content edges, table captions and every row's alignment, line endings, list indentation, card heights, CTA gaps, dividers and transitions to the next section. Compare each side photo's centre with the first and last visible lines of its neighbouring content, excluding stretched container whitespace. Check the stacked reading order, responsive table alternatives, review controls, expanded FAQs and relevant blog links. When screenshots are excluded, use DOM ranges, bounds, computed styles and supplied references. Report any unverified areas before sign-off.

Review visual continuity within each section. Look for isolated follow-up paragraphs, instructions, links, subheadings and tables when a two-column layout switches to a narrower block. Keep supporting details in the parent column where practical and centre the photo against the whole group. Check that neighbouring sections answer related customer questions in sequence. For moving pages keep duration beside pricing in the reading order and the quotation actions after both. Use the homepage Google rating source and profile link alongside the selected moving reviews. Never invent a rating when the summary is unavailable.

### Office relocation and moving sub-services (15A-9A/B)

- Pair /moving/office-relocation/ with /zh/辦公室搬遷/. Keep the main Moving cards and both English office articles linked directly to the service. Keep Service and breadcrumb data, localised pricing, quote and reinstatement links. Run `npm run check:consistency -- --moving` for the parent and office pairs. Keep office FAQs specific to workstations, IT equipment, timing, labelling and staffing. Omit household examples and business-hours reply wording.
- Small moves have a HK$980 minimum. Office packages start at HK$3,000, HK$6,000 and HK$10,000. Show 20/40/80 box or bag counts and equipment quantities as examples subject to assessment. Basic packing, protective wrapping and moving boxes are included. Full packing and unpacking are paid extras booked ahead. Customers secure confidential documents and valuables and arrange IT backups, disconnection and reconnection. Assess server racks, copiers and safes before confirming.
- Moving, clearance and reinstatement can be coordinated in one booking. Quote the latter two according to scope. Evening, weekend and public holiday work depends on assessment, access and availability. Confirm extra costs in advance. No urgent booking surcharge. Use remote quotes for small moves and offer free inspections for large offices.
- For subsequent phases, household package quantities are indicative. Basic sweeping of the old home is free on request, excluding professional cleaning. Assess the nearest vehicle access point and route for village houses. Warehouse sizes and starting prices can stay. Do not guarantee weights, quantities, layout planning or dedicated coordination. Assess machinery and forklift suitability individually. No cranes or external hoisting. Customers arrange specialist connections and installation. Overnight, weekend and holiday logistics require advance arrangements and availability.

### Final quotation and independent sign-off (15A-19)

- Audit every rendered section, including the final quote and contact block, in reading order against the approved reference. Check wording, repetition, headings, photo balance, action placement and mobile order. Record technical results separately from editorial judgement. Passing tests alone never establishes editorial readiness.
- Before trimming, map each fact to keep, merge, move or remove. Identify the destination for moved instructions and verify both languages after editing. Remove only redundant wording. Never trim a condition to meet a length target.
- Moving quotes use four or five service-specific bullets. Keep photos, addresses, access, dates and specialist details, remote quotation scope, large commercial inspection eligibility and seven-day validity. Preserve village parking and warehouse weights. Keep no-obligation wording in parent payment details. On all ten Moving pages use the standard contact block with the WhatsApp number. Omit language support and anytime messaging introductions from both the quote and contact sections.
- Run the Moving checker with the quote photos loaded. Review lists over five, side-by-side text taller than 1.5 times the photo, actions outside the intended column and detached supporting paragraphs. Investigate flags individually and report unresolved exceptions. Keep the WhatsApp action immediately after the text and before the stacked photo.

### Moving pre-release checks (15A-18)

- Check the rendered quote link at desktop and mobile widths. Keep the whole label in one inline wrapper when grouping “moving quote →” inside a flex link. Verify the space before “moving” has width when both words share a line.
- One office booking can cover the move, clearance and reinstatement. State that clearance and reinstatement are quoted separately. Include shops alongside warehouses, freight forwarders and airport cargo terminals in both local delivery sections. Keep customs responsibility and the cross-border exclusion.
- In menu tests wait for header initialisation before the first click. Verify the first click opens the menu without retrying it. Run both --moving and --menus locally before release.

### Moving guide cards (15A-14)

- All ten Moving routes use the main Moving page’s shared blog teaser between FAQs and the final quote. Keep three distinct, localised whole-card links, photos, category labels, headings, previews and arrow actions. Use the mobile carousel below 768px. Keep service-only rows focused on services and show the blog button for rows with articles.
- Keep office reinstatement and warehouse links on both office pages. Keep the English office movers comparison beside pricing. Test card destinations, image loading, keyboard focus, hover and both carousel directions without screenshots.

### Moving sign-off (15A-13)

- Keep the balance due on completion in pricing. Step 4 covers the advance call only. Group Hong Kong and short Chinese service endings in hero headings. Check rendered H1 lines alongside section copy at every Moving audit width.
- Keep machinery handling visible in the warehouse section and retain individual assessment. Pair the office reinstatement and warehouse links in related services.
- Village FAQs cover rooftop access, narrow stairs, carrying distance, box labels by floor and village gates. Do not imply a standalone move between floors. Keep bed and wardrobe dismantling, piano and massage chair limits beside access guidance. Link to Residential Moving for appliance preparation and customer-arranged storage.

### Warehouse and village-house moving (15A-9D)

- Pair /moving/warehouse-moving/ with /zh/倉庫搬運/ and /moving/village-house-moving/ with /zh/搬別墅村屋/. Link all four specialists directly from each localised Moving menu and card grid. Keep the old #warehouse-moving and #village-access targets for bookmarks. Check both menus with npm run check:consistency -- --menus. Preserve the direct URLs, parent breadcrumbs, matching Service names, four steps, prices, three Google reviews, six warehouse FAQs and five village-house FAQs, related links and final WhatsApp checklist. Run npm run check:consistency -- --moving across all ten Moving routes. Keep Step 2 conditional on sufficient information, the 50% deposit in Step 3 and the 15–30 minute call in Step 4.
- Warehouse starting prices are HK$4,000, HK$8,000 and HK$20,000. Assess boundary sizes of 500 and 2,000 sq ft individually. Keep machinery, forklift access and out-of-hours logistics conditional. Customers arrange specialist connections and customs paperwork. No cranes, cross-border transport or storage. Only large warehouse moves qualify for a free warehouse inspection.
- Village-house quotes are remote. Keep household package examples separate from box purchases. Check the nearest truck stop, route, stairs and turns. No external hoisting or moves without a safe route. Keep both pages’ access disclosures and balance due on completion.

### Residential moving (15A-9C)

- Pair /moving/residential-moving/ with /zh/住宅搬屋/. Link Residential Moving to the localised village-house page from the access section. Link the English moving checklist and local mover comparison to the residential page. Run `npm run check:consistency -- --moving` for all five Moving pairs.
- Preserve the HK$980 small-move minimum and indicative household packages from HK$2,000, HK$4,000 and HK$6,000. Verify the desktop quantities and mobile cards match. The 15/30/40 boxes or bags are transported items. A set of 10 boxes costs HK$200 with complimentary bubble wrap, tape and markers. Packing and unpacking are optional paid services.
- Keep remote quotes, customer-arranged storage, appliance preparation, safe stair access without hoisting, WhatsApp-only piano quotes, disposal-only massage chairs, and free basic sweeping on request excluding professional cleaning. Keep six specialist FAQs and link shared booking and access policies to the matching Moving page.

### Main Moving page checks

- For /moving/ and /zh/搬屋/ run `npm run check:consistency -- --moving` on localhost. Keep one matching Service entity per page without rating markup, reciprocal language links and direct 301 redirects from both retired process URLs. Do not add the disposal arrival promise to Moving.
- Check each heading has content in its own section. Keep appliance preparation in the moving-day checklist. Preserve all eight moving FAQs, three selected Google reviews, three localised guides and the quotation checklist. Check expanded disclosures and mobile line endings in both languages.
- Put the non-refundable deposit condition beside the cancellation rule. Preserve the 50% deposit, balance on completion, three-day notice, one free reschedule with sufficient notice, HK$500 late or repeat change fees and 14-day limit. Keep the access minimums in their own disclosure and state that they apply only to undisclosed conditions.

- Include disclosed stairs, lift transfers and additional carrying distance in the agreed moving quote. Retain the Terms' minimum charges for undisclosed access conditions, HK$800 per staircase as defined in the Terms, HK$800 per lift change and HK$800 per floor when failure to fit in the lift was undisclosed. Link to the Terms and confirm revised charges before proceeding. Never present these as standard rates for declared stairs.
- Distinguish household package transport quantities from the purchase of packing materials. Keep complimentary materials with box sets. Office and warehouse packages include basic packing, protective wrapping and moving boxes. Full packing and unpacking are optional paid services agreed in advance. Keep pricing, detailed process pages and their social and search descriptions consistent with these policies.

## Design review workflow

User preference: use both Emil and Impeccable for every visible UI design or layout change. Apply their guidance before editing and verify the rendered layout, not only functionality. Honour requests for no screenshots or screen-size comparisons; use the supplied visual reference and DOM/computed-style checks instead.

Apply the skill guidance below to visible UI changes anywhere in the project, including shared components and homepages. “UI polish — use Emil and Impeccable” explicitly requests both. Pure SEO metadata and copy-only edits can skip the design skills. When wording changes affect the layout, check the rendered result.

For each visible service-page update (layout, spacing, components, CSS, section structure, or interaction polish), read and follow `.agents/skills/emil-design-eng/SKILL.md` before editing. For stronger critique/polish passes, also use `.agents/skills/impeccable/SKILL.md` (`/impeccable critique|polish|audit|…`, Codex `$impeccable …`). Codex copies live under `~/.codex/skills/emil-design-eng` and `~/.codex/skills/impeccable`. Follow the established furniture-page layouts. Keep short lists beside photos in one vertical column using `stacked-options`. Inspect the entire edited section in both languages on desktop, tablet and mobile, including the actual list alignment, wrapping, spacing, image and following paragraph.

## Parent services and individual items

- Furniture and appliance removal share the bilingual furniture main process templates. Change only the service noun, heading and photo description. Keep photo requests brief. Put access details and booking disclaimers in the final quotation section. Do not add “during business hours” or “辦公時間內” to these steps.
- Check all four rendered steps in each language, including the usual 10-minute quote, conditional same-day arrival in as little as one hour, 15–30 minute advance call, emphasis and quotation jump. Never exempt an eligible page from wording checks to pass a layout audit. Preserve the approved limits for wardrobes, outdoor furniture and loose rugs. Apply the disposal timing rule below to all 35 pairs.
- Run `npm run check:consistency -- --process-audit` for paired disposal routes and report review flags separately from failures. A layout pass alone does not verify service copy.

- Use the matching language of Furniture Disposal as the layout reference for parent service pages such as Appliance Removal. Use Mattress Disposal or Sofa Removal for individual items. Check the rendered reference alongside the edited page before sign-off.
- Parent pages follow this order. Hero with WhatsApp and pricing links, four steps with a quotation checklist link, pricing with two actions, three Google reviews, specialist cards, relevant service information, service areas, FAQs, the approved route-specific categories, relevant localised guides, quotation checklist and contact details. Use only supported service claims and relevant guides. Do not copy unrelated case studies, awards or arrival promises.
- Reuse the main service typography, spacing, pricing layout, two-column mobile specialist grid, guide carousel and 1,088px quotation layout. Centre appliance, furniture and junk removal specialist grids at a maximum of 1,088px. Check the whole specialist card is clickable and keyboard focus is visible. Preserve both languages' category markup.
- Run `npm run check:consistency -- --main-services` on localhost for English and Traditional Chinese home, furniture and appliance pages. The full checker also covers individual services. Compare the baseline against approved changes before updating any hashes.

## Service-page cards and information panels

- On both fridge removal pages, match appliance removal's centred 1,088px content width for the built-in, commercial, preparation, recycling and service-area sections. Measure the inner photo/text grid and service-area content, excluding full-width backgrounds. Check both routes with the consistency checker's card and width audits. Keep same-day scheduling conditional, distinguish collection duration from arrival time and retain WhatsApp-only remote quotes in the final checklist.

- On both homepages and the furniture and mattress disposal pages, pair the pricing link with the yellow WhatsApp CTA. Use a white secondary button with a 1px ink border, ink text and inverted hover colours. Keep both buttons 46px high with 4px corners, centred with a 16px gap. Wrap into centred rows where needed. Match labels to the destination (furniture pricing guide or general service pricing). Preserve visible keyboard focus. Keep paragraph links deep orange and the final quotation CTA standalone.

- For service navigation cards with relevant destinations, use a dark descriptive heading, a visible orange “View details →” or “查看詳情 →” link below the summary and a single native link covering the entire card. Include the service name in its accessible label. Check keyboard focus, touch targets across the photo and text, and compact mobile wrapping. Link to a relevant section when there is no standalone service. Leave the approved catalogue layout and icons unchanged.

- Use relevant photographs for item-type cards. Keep the approved category layout for each route and their existing icons unchanged.
- For cards comparing disposal options and alternatives, centre a simple 32px outline SVG 12px above each heading. Follow the bicycle removal cards. Use no coloured icon background or emoji. Hide decorative SVGs from assistive technology.
- Keep government information panels text-led, with a left-aligned heading, concise guidance and a descriptive link to the official source. Omit decorative icons and government logos. An external-link indicator beside the link is fine.
- Apply these patterns consistently in English and Traditional Chinese.

## English text wrapping

Check English paragraphs, list items, FAQ questions and expanded answers for single-word final lines. Measure rendered lines with DOM ranges at desktop, tablet, 390px, 320px and any reported problem width. Keep short closing phrases together where needed, preserve natural wrapping and recheck for overflow. Avoid forced line breaks and whole-paragraph balancing. Only shorten wording when authorised and preserve its meaning.

## Heading line breaks

- Check English card descriptions at 320, 360, 375 and 390px. Keep hyphenated appliance terms intact and avoid a line containing only “and”. Group short heading endings such as “for collection” and “working appliances” when they fit. Preserve the wording, font size and two-column mobile grid.
- Accept natural two-line service names and footer links only for the specific labels and components covered by the checker. For “integrated dishwashers”, allow a break between the words only when the measured phrase is wider than the text column. Keep overflow, clipping and isolated Chinese character checks active.

Keep natural line wrapping for Chinese body copy. Do not balance entire paragraphs or lists to fix a short last line. Keep only a short meaningful ending together where needed. Check line lengths against the available width, including pricing introductions and card text, and verify that short links and buttons still fit on mobile.

On both furniture disposal pages the three recycling, donation and disposal outline icons use the deep orange link colour (`--text-link`). This exception does not apply to the approved category layout for each route.

Check Traditional Chinese body paragraphs, process steps, lists, captions, review text, links, buttons, cards and expanded FAQ and category answers for isolated final characters too. At 320px, 390px, tablet, desktop and any reported problem width, measure actual rendered lines with DOM character ranges after fonts load. Ignore punctuation and whitespace when counting characters. Check for punctuation-only endings and split short labels as well. Use scoped wrapping or keep short phrases together without changing approved wording. Recheck overflow, spacing and controls after the fix. Heading checks and overflow tests alone do not cover this.

Never leave a single Chinese character on a heading line, even when followed by punctuation (such as 辦？). Keep short question endings such as 怎麼辦？ together using non-breaking phrase groups. Verify rendered lines by character ranges before release, counting punctuation separately. If screen-size comparisons are excluded, check at the current viewport and inspect the phrase boundaries in markup.

For every new or edited heading, check the actual rendered lines at desktop, tablet and narrow mobile widths (including 320px and 390px). For Traditional Chinese headings, break at natural phrase boundaries and keep question endings with their phrase. If just one or two characters or punctuation wrap onto a line, adjust the break or shorten the wording and check again. Keep the heading as one semantic element.

## Service-page heroes

Match the hero gradient to the actual text position at each responsive breakpoint. When copy moves from a side to the bottom centre, switch the side gradient to a bottom-up fade and preserve the navigation shading. For copy that stays aligned to one side or centred vertically, keep the shading behind that copy. Check the final computed overlay, including pseudo-elements and page-specific overrides, against the heading, subtitle and buttons in both languages where available.

Whenever a hero photo, layout or wording changes, verify each rendered heading, subtitle, button and secondary link separately in both languages where available. Check the actual text line positions, wrapping, button edges, spacing, contrast and clearance from the photo subject. Inspect responsive rules including automatic margins. Container alignment and overflow checks alone can miss a displaced subtitle. Honour requests for no screenshots or screen-size comparisons by checking DOM ranges, element bounds and computed styles at one relevant viewport and reviewing the remaining CSS rules. Report any limits on verification.

Before recommending or applying hero copy, preview the exact wording on the relevant route at desktop and narrow mobile widths (include 320px and 390px). Check the rendered subtitle line count and that the heading, subtitle and quote button fit the hero. Start with one short sentence and move supporting details into the relevant section below. Report the widths and wraps actually checked.

## Speedy Move editorial photography

- Prioritise genuine photos of the owner, employees and completed jobs. Preserve relevant, reasonably clear originals, including working photos on item cards. Never replace them solely for visual consistency.
- If authenticity is uncertain, ask before recommending a replacement. Reuse suitable existing photos first. Generate images only to fill genuine gaps and never present them as evidence of a completed job.
- Before generating a blog hero, review related thumbnails together in listing order. Check adjacent cards and recent covers for repeated poses, furniture, rooms, camera angles and framing.
- Choose a scene that identifies the article at thumbnail size. Vary the setting, subject and composition while keeping natural daylight, realistic Hong Kong details and consistent colour and photographic quality.
- Include a worker only when the action helps explain the article. Keep recycling facilities and item-only scenes people-free. Service pages follow the separate service photography guidance.
- Check the wide hero, thumbnail and social crops for subject visibility. Present new images for approval before applying them.

## Service-page photography

Vertically centre side-by-side photographs against the complete adjacent text column by default, including any quotation instructions. Exclude headings spanning both columns. Use responsive alignment without fixed offsets, preserve the crop and aspect ratio, and check both languages independently. Verify that stacked layouts retain their intended order and spacing.

- Match the natural documentary style of the moving and scrap metal pages. Use believable Hong Kong settings, natural daylight, realistic wear and candid working positions. Check hand placement, tool contact and how loads are supported.
- Show at most two workers per photograph. Use one for heroes, pricing assessments and dismantling, two for heavy lifting or commercial clearance, and one or two for collection and transport.
- Keep the backs and shoulders of orange polos plain in generated photos. Place any uniform logo on the front chest only.
- For all future generated Speedy Move photos, depict workers with lean, physically fit builds. When two appear, distinguish them by face, age, hairstyle and height. Check both workers against this preference before presenting a preview.
- For new item-category illustrations, prefer people-free photographs. Preserve genuine working photos on item cards. Keep recycling-facility photographs people-free. Show the actual objects or sorted materials. Omit Speedy branding, artificial recycling symbols and government logos from facility scenes to avoid implying ownership or endorsement.
- Review each generated image against these rules before presenting it. Keep revisions separate from originals and wait for approval before applying photos to either language.

## Service-page review workflow

Unless the user asks for a proposal or read-only review, apply approved service-page work directly on localhost in both languages. Briefly report Search Console findings, baseline and competitor comparisons, material removals, SEO decisions and genuinely unresolved business details. Do not paste the complete draft in chat unless requested. Leave unconfirmed claims out and continue with confirmed work.

Review existing photographs separately. Present newly generated images for approval before applying them. Verify both local routes, metadata, links and preserved content, and provide localhost links. Deploy only with explicit approval, then verify the live routes.

## Editorial and SEO decisions

### Permanent whole-page editorial review

Owner preference for English and Traditional Chinese copy: cut fluff by default. Remove polite filler, vague prompts and lead-ins that add no information. For example, omit 「如需即日清走，請告訴我們。」 when the next sentence already explains same-day availability. State the useful fact directly. Keep requests that tell customers exactly what to send or disclose and why it matters. Apply this check to every sentence, including process steps, FAQs and calls to action, before presenting or publishing copy.

Before recommending changes and again before release, read each rendered language version in order, including cards, shared sections, expanded FAQs and calls to action. For every section ask:

1. Which distinct customer question does it answer?
2. Where else does the page already answer that question?
3. What must the customer know before requesting a quote or committing to a booking?
4. Would the information serve readers better in an existing section, an FAQ or beside the relevant action?
5. Does the whole page remain easy to scan and read, especially on mobile?

Give each fact a primary location. Repeat it only when it helps a customer make a decision at that point. Preserve useful facts, conditions, exceptions and evidence without automatically giving each its own section. Recommend specific items to keep, shorten, merge, move or remove, explain the benefit and identify where retained details will live. Check both languages for unintended omissions. Prioritise customer needs over word count or keyword repetition. A responsive layout check alone cannot establish editorial quality.

### Phase 5E review standard

- Apply this standard to all remaining Phase 5E articles, services and consolidation decisions. Compare fresh Search Console exact-page and query data with equivalent earlier periods. Record filters, dates, query mix, sample limitations and competing URLs. Define each page’s purpose before recommending changes. Overlap alone does not justify a redirect.
- Compare the original, approved and current versions. Preserve useful details, owner-confirmed policies and successful wording. Correct factual errors using current primary sources, link directly to them and qualify uncertain claims. Remove unnecessary repetition, generic filler and unsupported promises. Match promotion and calls to action to reader intent.
- Use accurate titles, descriptions and previews. Check contextual links, reciprocal links and localised destinations. Prioritise genuine first-hand examples. Never present illustrative or generated photographs as proof of actual work. Check for repetitive images and follow existing typography, colours, table and FAQ conventions.
- Document remaining risks as editorial judgements. Low or negligible risk is suitable for implementation. Investigate and explain low–medium uncertainty. Resolve medium or higher risks before recommending deployment, prioritising high risks. Avoid stylistic rewrites without a demonstrated benefit.
- Check rendered pages, indexing eligibility, canonicals, sitemap entries and redirects where relevant. After an authorised release verify production, establish a dated performance baseline and recommend recrawl and ranking review dates. Do not infer recovery from pre-update data.

### Preserve previously approved wording and design decisions

Before proposing a revision, compare the current version with earlier approved versions and the original implementation rationale where available. Recommend changes only when they address a demonstrated customer need, factual error, confirmed business policy, accessibility problem or meaningful SEO opportunity. Avoid reverting to previously replaced wording without new evidence. Retain the existing version when alternatives offer only stylistic differences. Treat questions about a recommendation as requests for justification and reassessment. They do not automatically authorise reversing it.

### Confirmed service policies and efficient updates

- For implementation requests, apply the agreed wording directly and summarise changes, exceptions and checks. When asked for review only or wording first, present the proposal and wait before editing.
- Carry forward the owner's latest confirmed answers on comparable furniture services without repeating the questionnaire. Raise only material gaps, exceptions or conflicts. Never infer a duration from a yes/no answer or a customer review.
- Furniture dismantling is part of removal and disposal or an accepted move with transport and reassembly. Never offer dismantling alone, including in metadata, FAQs and translated copy. This supersedes earlier wardrobe and outdoor furniture wording. Outdoor furniture relocation is only occasionally accepted. Assess whether fragile or older items can be reassembled.
- The minimum furniture collection charge is HK$980, including single items and ordinary dismantling where required. Keep it as the only published furniture collection price unless instructed otherwise. Confirm additional handling and protection in the quote. Use the quotation policy below. Same-day availability depends on scheduling. Crews call 15–30 minutes before arrival and can sweep on request.
- Ask customers to disclose insects and termites before booking. Retain any stricter item-specific pest requirements. Suitable furniture materials go to recycling facilities first, with declined materials sent for appropriate disposal. Customers arrange charity acceptance themselves and transport is chargeable.

### Owner-confirmed quotation and payment policies

- Owner clarification (13G-3) supersedes earlier wording. Omit “during business hours” and “辦公時間內” from quotation timing in both languages. Keep “usually” and the sufficient-information condition. This does not promise round-the-clock replies or change collection hours.
- Follow the mattress and sofa single-item pricing pattern. State the HK$980 minimum even for one item. Avoid “per collection date” and “每個清運日” in service pricing introductions. Keep detailed date and truckload conditions in pricing guides and retain required service FAQ disclosures.
- Before recommending copy, reconcile older rules with the latest owner corrections and check both rendered languages.

- All quotations are free with no obligation to book. Quote furniture disposal, junk removal (including full clearances), residential moves and small commercial moves remotely from photos, videos and customer information. Only large office and warehouse relocations qualify for free pre-quote inspections among these services. Preserve separately confirmed demolition and reinstatement assessment arrangements.
- We usually provide a quotation within 10 minutes once sufficient information is received. Never guarantee this timing. Request photos or video of all items, collection address and floor, lifts, stairs, access restrictions, carrying distance, dimensions of unusually large furniture and preferred date and time where relevant.
- Assess the whole collection together. Combining items normally costs less than separate collections. The only published furniture collection price is the HK$980 minimum per booking, including single items.
- Include collection, labour, loading, ordinary dismantling, stairs, additional carrying distance, transport, standard disposal and agreed protection or special handling in the quote. Consider volume, quantity, weight, manpower, dismantling complexity and lift access. Only actual parking and Discovery Bay vehicle entry fees are separately reimbursed against receipts.
- Accepted quotations are fixed if items, access and work match the information supplied. Agree revised charges before starting. Ask for advance notice of extra items. On collection day assess additions on site subject to time and vehicle capacity and confirm any additional charges before proceeding. Never imply that small additions are free.
- Every moving and disposal booking requires a 50% deposit to confirm, with the remaining 50% due after completion. Accept cash, FPS, bank transfer, PayMe, credit cards and Alipay. Only credit cards incur a 4% surcharge.
- Apply these rules in English and Traditional Chinese across body copy, FAQs, metadata, structured data, shared components and future content.

### Seven service pairs (13Q-4)

- Preserve the successful Chinese dishwasher and microwave titles and the appliance page’s oven summary and link. Retain commercial oven and steam oven coverage. Keep the Chinese printer title “打印機及影印機回收｜香港上門清走服務｜Speedy Move”.
- Keep cracked-screen and second-hand purchase answers in the TV FAQ and battery/UPS restrictions beside accessories. Explain cartridge condition and printer-only collection together in the printer FAQ.
- Emphasise office and school equipment, servers and racks on computer pages. Keep mixed devices, routers and cables on electronic waste pages, with localised GREEN@COMMUNITY and WEEE links. Preserve customer data responsibilities and service exclusions in both languages.
- Use the bicycle card deep orange outline for disposal options. Preserve the approved category layout for each route separately.

### Seven appliance and electronics services (13Q-2, owner confirmed)

- Apply these decisions in English and Traditional Chinese. Dishwasher collection includes agreed disconnection of accessible ordinary inlet and drain hoses and unplugging. Customers arrange specialist plumbing or electrical work separately. Keep cabinet, plinth and raised-floor constraints visible.
- Include ordinary dismantling of built-in microwaves and ovens with disposal. Assess complex cabinet work separately. Customers must arrange professional gas disconnection before gas oven collection.
- Assess wall-mounted TVs and brackets before removal. Exclude wall repairs and reinstatement. Accept ink and toner cartridges only with a printer and subject to condition.
- Customers arrange data erasure before handover. No data wiping, drive destruction or destruction certificates. Assess batteries and UPS units individually. Decline leaking, swollen or otherwise hazardous batteries.
- Keep a single HK$980 minimum per collection, the approved receipt exceptions and deposit/payment terms. Follow the [appliance sub-service plan](notes/appliance-sub-services-implementation-plan.md) for all ten bilingual appliance pairs, one pair at a time. Use the three Sofa steps with item-specific conditions. Merge scheduling and the advance call in step three, omit the step link and preserve quotation details and anchors. Do not add business-hour qualifiers. Use general customer review headings for related verified reviews. Keep government eligibility separate from paid collection.
- Check all seven pairs at 320, 390, 768 and 1440px. Keep the approved catalogue layout intact. Check installation conditions, pricing before reviews, item-specific guidance, areas, FAQs, guides and quotation links against the saved source before updating the preservation references.

### Air conditioner disposal (13O-1, owner confirmed)

- 13O-4 keeps the 13G-3 quotation rule. Never add business-hour qualifiers in either language. Retain the usual 10-minute quote after sufficient details and conditional one-hour arrival. Keep paid collection distinct from free government recycling. At 320px and 390px check actual heading breaks inside 冷氣機 and 可以, including the shared item heading.

- Apply these rules in English and Traditional Chinese, including FAQs, search descriptions and related service pages. HK$980 is the minimum collection charge even for one already dismantled unit. Assess window units from photos of the installation and access. Dismantling costs extra and the fee must be confirmed in the quote before booking. Bracket removal is available. No scaffolding or external rope access. Customers arrange sealing, window repairs and reinstatement separately.
- One window unit normally takes 30–60 minutes to dismantle and remove after arrival, depending on installation and access. Never apply this duration to split units. Keep it separate from the usual 10-minute quote after sufficient details and conditional arrival in as little as one hour.
- Customers arrange split-system dismantling separately before collection. Accept indoor and outdoor units, removed pipes and brackets. Assess other dismantled AC equipment by photo. Do not promise dismantling of all systems, specialist refrigerant work, damage-free outcomes or installation. No DIY dismantling instructions. Distinguish paid collection from eligible free recycling and retain the localised official WEEE link.

### Confirmed mattress collection policies

- Apply the conditional one-hour arrival wording from the main disposal pages to both mattress pages. Keep it separate from the usual time to remove a standard mattress after arrival. Check both languages against the current parent page before drafting, including quote timing, advance calls, deposit, balance and card surcharge. Verify the rendered text with `npm run check:consistency`. Review other items individually before extending arrival claims. Never assume a specialist item qualifies.

- The HK$980 minimum applies even to one mattress. Arrange collection from the bedroom before or after replacement delivery, including same-day requests subject to availability and access. Include delivery packaging in the combined quote when requested in advance.
- Never cut or dismantle mattresses. Where construction permits, roll and secure them with ties. Assess the lift, stairs, turns, landings and headroom. Include stair carrying and extra carrying distance in the agreed quote. Decline unsafe routes. Include wrapping materials and labour in the quote when the customer or building management requires wrapping.
- Assess damp, mould, odours, stains and pests in advance and agree precautions. Require professional pest treatment, full plastic sealing and a “Contains Bed Bugs” or “含床蝨” label before collecting a bedbug-affected mattress. Routine wrapping cannot replace these requirements. Exclude clinical, hazardous and toxic waste.
- Include agreed bed frames, headboards, hydraulic beds and bunk beds with removal. Assess adjustable or electric bases beforehand. Drain waterbeds before collection. Assess bulk and commercial replacements by quantity, sizes, floors, deadlines, lift and loading arrangements. Multiple truckloads depend on assessment and availability.
- Normally try a recycling facility first. The facility dismantles accepted mattresses and separates recoverable materials. Acceptance depends on construction, condition and facility requirements. Arrange appropriate disposal if declined. Collection is chargeable even for usable mattresses.

### Owner-confirmed defaults for all districts and neighbourhoods

Apply these Discovery Bay and North Point answers across both languages and future area reviews. Carry forward later owner confirmations on the same basis. Ask one question at a time only for a material gap, conflict or genuine local exception. Use relevant details selectively and avoid repeating identical local copy.

- Collect directly from flats on any floor, including walk-ups, houses, terraces and gardens, subject to access and safety assessment. Customers need not bring items downstairs. Use our own truck, arrange vehicle access and the nearest suitable stopping point. Include stair carrying and additional carrying distance in the quotation. Customers normally check management rules, book goods lifts and obtain required permissions. We can supply vehicle and worker details for registration.
- The HK$980 minimum applies to furniture (including single items) and packing material collections. Use the quotation policy below. Same-day collection depends on availability and building access. Call 15–30 minutes before arrival. Customers reimburse actual parking fees separately against receipts. In Discovery Bay also recover the actual vehicle entry fee against a receipt. No other separate transport fees. Do not assume entry fees elsewhere.
- Ordinary dismantling is included in the removal quote. Assess complex work beforehand. For disposal only, furniture may be cut into smaller pieces if necessary after assessment and customer approval. Never offer standalone dismantling.
- Handle full and partial clearances for local moves, departures and handovers, older flats, individual bulky items, appliances, electronics, clothes, books, kitchenware and miscellaneous non-hazardous belongings. Separate items to keep according to customer instructions and sweep on request. Assess heavily cluttered flats beforehand. Ask customers to disclose hygiene issues, insects, termites or other pests in advance.
- Accept outdoor furniture, plants, pots, branches and garden waste, cartons, foam, polystyrene, bubble wrap, plastic wrapping, wooden frames and pallets. Quote renovation debris and construction materials separately. Exclude regular domestic garbage, food waste and hazardous materials.
- Cover offices, shops, restaurants, cafés, warehouses, industrial premises and tenancy handovers, including office furniture and equipment, displays, counters, unwanted stock, racks and surplus materials. Assess heavy machinery, commercial kitchen equipment and fixed shelving beforehand.
- Distinguish service availability from local evidence. North Point's most common confirmed jobs are move-out/departure clearances, older flats with accumulated belongings and bulky furniture requiring dismantling. Walk-ups with distant parking and commercial handovers are also confirmed there. Discovery Bay examples include families relocating locally or overseas, oversized sofas and house clearances with outdoor furniture. Do not attribute actual jobs, frequency, building rules or local fees to another area without evidence.

### Competitor research for service pages

- For every service-page review, compare the English and Traditional Chinese pages with relevant Hong Kong contractors serving the same customer need. Read their current service pages in both languages where available. Record the review date and link to the sources.
- Compare service scope, exclusions, pricing and quote conditions, access, dismantling, customer preparation, FAQs, evidence and booking steps. Report specific gaps, what Speedy Move already does well and which recommendations the research supports.
- Weigh the findings alongside Search Console data, the 25 November baseline, current local and live content, verified customer reviews and the owner's latest confirmations. Flag missing evidence and conflicts. Never copy competitor wording or assume their services, rates, guarantees or credentials apply to Speedy Move.

### Copy and metadata

- Before recommending changes, compare credible alternatives against the same customer need. Review the whole page, its navigation, related pages and both languages. Give the preferred option and explain any exception to established patterns.
- Use the shortest H1 that clearly identifies the page. Prefer familiar menu labels and short, descriptive, consistent slugs. Preserve established URLs unless a change has a clear benefit.
- Write readable SEO titles around search intent. Use relevant Search Console evidence when available. Distinguish measured results from assumptions and editorial preferences. Avoid promises about rankings.
- Include Hong Kong or 香港 where the location helps readers understand coverage or distinguish a result. Decide separately for each title, heading and description.
- Remove filler, redundant qualifiers and repeated claims. Inventory relevant service pages, guides, charity links and authoritative resources before drafting. Verify localised destinations, fragments and reciprocal links after editing.

## Content preservation before and after a rewrite

### Phase 13P-5 disposal release checks

- Before editing, run `npm run check:consistency -- --preservation`. Save dated original, production and pre-edit local copies outside the deployed tree. Record unavailable sources. The local hashes in scripts/preservation-reference.json detect drift only. They do not establish approval or replace recoverable copies.
- For each language pair, map each original fact to its rendered section or FAQ. Compare every H2 with the equivalent furniture or appliance section and check named items, connections and disconnection, access, handling, exceptions and eligibility against the parent and specialist pages. Review quotation timing, earliest arrival, duration and advance call independently. Piano arrival within one hour remains unconfirmed. Avoid mixed-clearance instructions in single-item steps.
- Run the preservation and process audits again after edits. Check changed headings, copy, FAQ answers, structured data, links, media, metadata and categories against the saved originals. Review dynamic reviews separately. Classify every difference and record reasons and approval for removals. Add a bilingual regression assertion for each restored policy. Never regenerate the inventory wholesale to clear failures. Update only reviewed fields for affected routes in the same change, then rerun both audits.
- Before deployment provide a bilingual preservation report listing routes, baseline dates, retained and relocated details, approved removals and reasons, heading and policy exceptions, test results and outstanding manual checks. Resolve unexplained losses, unsupported guarantees and fee conflicts before release. A clean hash comparison cannot establish semantic parity.

- Save separate dated production and local baselines before substantive rewrites. Keep them outside the deployed tree with a route manifest, capture failures and enough source information to recover unpublished work.
- Never shorten useful content solely to fit a layout. Improve the presentation first. Retain specific examples, measurements, approximate figures, project constraints, methods, outcomes and exceptions. Repeated instructions can be combined only if the remaining text still tells customers what they need to do.
- Keep a useful summary on the main page even when a specialist page has more detail. Check the linked page for consistency. Record contradictions rather than combining unverified versions of the same event.
- Keep original facts unless shown to be inaccurate, obsolete, genuinely redundant or explicitly approved for removal. Report substantive removals before implementation and reread the complete rendered page afterward.

- Before proposing a rewrite, record the baseline for both languages (live URL and date, or the relevant revision). Check for unpublished local edits and preserve them. A Git snapshot may differ from the last deployment.
- Compare each section by meaning, including hidden tabs, accordions, shared blocks, metadata and structured data. Track credentials and their heading prominence, registration numbers, insurance, scope, exclusions, approvals, customer obligations, service conditions, prices, units, surcharges, times, documents, project evidence, reviews, media and links.
- Map each substantive fact to its destination in each language. Classify changes as keep, restore, improve or remove and explain why. Flag proposed losses or reduced prominence before editing. Preserve the original until removal or replacement is approved. When newer owner confirmations supersede older copy, record that distinction. Never silently resolve conflicting or unverified claims.
- After editing, check the rendered pages against that inventory, including interactive and shared content, before deployment. Verify relevant sibling pages when changing shared code. Report unresolved differences and limits of the baseline. Matching counts or keyword searches alone cannot establish preservation.

### Confirmed collection and quotation policies (Phase 5E-2A-7C)

- Furniture disposal and junk removal quotes are free, usually within 10 minutes once sufficient information is received. Complex work may take longer. Never guarantee timing. Use photos, videos and customer details. No on-site quotation visits for disposal or junk removal, including full clearances. See moving exceptions below.
- Same-day junk removal and furniture disposal depend on availability, location and building access. On both homepages and furniture disposal pages use “Depending on availability, we can arrive in as little as 1 hour.” and “可安排即日清走，視乎檔期，最快可在 1 小時內上門。” Keep location and building access conditions in the same-day FAQ. This is the earliest possible arrival only. Never promise it, describe it as completion time or apply it to moving or demolition.
- Accept one-off collections of bagged non-food, non-hazardous belongings such as clothes, books or packaging without bulky items. Exclude food waste, leftovers, expired groceries, hazardous materials and regular domestic rubbish collection.
- Apply the HK$980 minimum once across item categories. Quote mixed loads together, normally cheaper than separate collections. Quote one job with multiple same-day truckloads as a whole. Apply the minimum separately to each collection on different dates.
- Moving and disposal can share one quotation and normally take place on the same day, subject to capacity, addresses, access and scheduling. Coordinate with handover deadlines where available. Customers may keep essentials until their final day.
- With access arranged and items clearly identified, customers need not attend. Coordinate with their representative and provide completion photos on request. Customers can label items to keep or mark photos. Confirm the list before starting and contact the customer about any uncertainty.


### Sofa removal and disposal

- Charge for all sofa collections regardless of brand, age, condition or resale value. No free collection or purchases. The HK$980 minimum applies once per agreed collection across item types and same-day truckloads, also for donation transport. Separate dates have separate minimums.
- Normally take sofas to a recycling facility first and arrange appropriate disposal if declined. Never promise recovery. Customers arrange donation acceptance.
- Standard dismantling is included. Allow for access, stairs and carrying distance in the quote. Only actual parking and Discovery Bay vehicle entry fees are reimbursed against receipts. No Lamma entry fee claim. Quotes are remote only, normally within 10 minutes after sufficient information. Complex jobs may take longer.
- Usually complete removal within one hour of arrival including standard dismantling. Difficult access and stairs can take longer. Most common confirmed examples are separating L-shaped sofas, removing electric recliner motors or mechanisms and carrying oversized sofas downstairs. Legs, armrests, backrests and connectors may be detached. Disconnect electric recliners as needed. Cutting for disposal only requires assessment and customer consent. Replacement deadlines depend on availability.
- Assess torn or peeling upholstery, exposed foam, heavy or pet stains, water damage, mould, odours and insects in advance. Take appropriate precautions. Bedbug-affected sofas require professional treatment, complete plastic sealing and clear labelling before collection.
- Moving may include dismantling, transport and reassembly. Assess fragile or older sofas first. Combine moving and disposal when feasible and available. No standalone dismantling.
- Confirmed commercial collections include office reception areas and staff lounges, hotels, serviced apartments, clubhouses, restaurants, cafés, bars, retailers and showrooms. Assess built-in sofas and fixed restaurant booths beforehand. Separate demolition charges may apply.

### Massage chair disposal

- Provide paid collection for disposal only. The HK$980 minimum applies regardless of brand, age, condition, function or resale value. No free Speedy Move collection, purchase, standalone dismantling, relocation or reassembly. Donors arrange acceptance and transport independently.
- Include stair carrying and extra carrying distance in the quote. Only actual parking fees and Discovery Bay vehicle entry fees are reimbursed separately against receipts. No other separate transport fees.
- Normally take the chair to a recycling facility first. If declined, arrange appropriate disposal. Never guarantee recycling or imply retailer offers are Speedy Move services.
- Assess whether a stuck or reclined chair can be carried intact. Armrests, backrests or footrests may be removed. Cutting components for disposal requires assessment and customer approval.
- Confirmed experience includes OSIM, OGAWA, Panasonic, FUJI and ITSU. Do not imply brand affiliation. Homes are most common, followed by offices and staff break rooms. Other confirmed premises include hotels, clubhouses, shopping centres and showrooms.
- Quote multiple chairs together, including multiple same-day truckloads when needed. Coordinate with management and loading times. Out-of-hours collection depends on availability. Assess fixed installations beforehand. Customers arrange disconnection or removal of payment systems before collection.
- Assess torn upholstery, exposed foam, water damage, mould, exposed wiring and electrical damage and take appropriate precautions. Ask about hygiene and infestations beforehand. Chairs with bedbugs must be professionally treated, sealed and clearly labelled before collection.

### Phase 5E service-page readability

- Lead with what customers need to decide and book. Keep a concise service summary and link to relevant guides for detailed research.
- Explain each confirmed policy where it helps most. Publish only relevant policies on each page and preserve important exceptions, customer responsibilities and fees.
- Retain genuine project evidence, photographs and specific operational experience. Add photos where they explain the service or help readers understand a decision.
- Use FAQs for outstanding customer questions. Avoid duplicating full answers already in the main copy. Set no arbitrary word count or FAQ quota.
- Before presenting a draft, review the complete page in each language for repeated advice, competing calls to action and unnecessary detail.

## Social previews

- For every new or substantially updated page, review the actual Open Graph and Twitter images on both language routes. Check the subject and crop even when an image is already assigned. Flag generic fallbacks and unrelated photos.
- Prefer a relevant existing photograph shared by both languages unless it contains language-specific text. Prepare a dedicated 1200 × 630 JPEG from the best available source. Use the page-level social image field without changing visible photos or the site-wide fallback.
- Verify the rendered HTML on localhost and again after an authorised deployment. Check for one absolute og:image and twitter:image URL each, the intended large-image card, and a successful image response with the correct file, dimensions and content type. On localhost, test the image path locally even when the tags use the production domain.

## Booking sections

- Except for the bilingual Demolition parent (15D-14A-24C), use a process-first layout for furniture disposal and for service and sub-service pages as they come up for review in both languages. Place the four concise booking steps directly after the hero, followed by accepted items, pricing and service-specific examples. Preserve approved wording and media when moving an existing process. Keep detailed quote requirements in one accessible checklist and avoid repeating them on cards. Preserve the approved category layout for each route. Leave unrelated pages unchanged.

- When reviewing disposal and location pages, use four ordered steps with bold inline introductions. Use **Send photos.**, **Get your quote.**, **Choose a time.** and **On collection day.** in English and natural equivalents in Traditional Chinese. Keep the broader homepage wording where it covers several services.
- Keep instructions concise and specific to the job or district. Explain what to show, relevant access details, quote conditions, scheduling restrictions and what happens on arrival. Preserve confirmed exceptions. For locations, mention same-day availability and the 15–30 minute call before arrival.
- Centre the heading across the full section. Keep district names together. Place the steps in one column and vertically centre a 3:2 photo alongside the steps alone. Keep the subject visible without stretching the photo.
- On location pages centre the yellow **Get a WhatsApp quote** button below the steps. Keep the number in the link and avoid repeating it in the paragraph. On service pages check nearby calls to action before adding a button. Apply this pattern as pages are reviewed.

## Whole-page copy and call-to-action review

Keep quotation instructions permanently visible in both languages on service pages. Place job-specific guidance, including office and restaurant clearance requirements, in the relevant text column under a matching subheading with a subtle divider. Do not put it in a collapsed panel. Keep FAQs and any retained category panels expandable.

Keep four related categories on the furniture disposal pages. Preserve their order, labels, contents and links during copy, SEO and layout updates unless the user explicitly requests a category change.

Before proposing or editing customer-facing copy, read the complete rendered page, including shared sections, cards, FAQs and the final contact block. Review all calls to action together rather than optimizing each section independently. Count requests by meaning (photos, district, quote), not only identical phrases.

Give each section a purpose: hero explains the service with one primary CTA; process explains the initial photo/information requirements once; service and item cards explain scope; pricing explains cost factors with a short quote CTA; contact may repeat one concise final reminder. Avoid a photo-request sentence immediately beside a photo-request button. Keep photo instructions in FAQs only when they add necessary information, such as extra items after a quote, unusual materials or assessing a tight access route. Retain actionable assessment details and accurate service conditions; do not impose an arbitrary keyword or CTA quota.

After editing, reread the complete rendered page for repeated instructions, unnecessary sales prompts and contradictions. Check paired languages unless the user explicitly limits the edit to one language, and verify shared edits do not affect excluded pages. Preserve existing formatting for copy-only work. Honour no-screenshot and no-screen-size-comparison requests with DOM/computed-style checks. Report reviewed scope and distinguish recommendations from applied changes.

### Donation collection and delivery (Phase 5E-2A-10I-7G-2)

- All Speedy Move donation collections and deliveries are paid, including single items. Historical free collection and cash-back promotions have ended. The HK$980 minimum applies once to a combined donation and disposal collection. Quote the whole job remotely from photos or video and customer details, free and without obligation. No site visits for quotes. Apply the agreed quotation, access, protection, parking and Discovery Bay receipt rules above. Never promise a one-hour arrival or guaranteed same-day donation.
- Recommend charities and platforms. Customers find and contact recipients, submit offers and secure acceptance themselves. After acceptance we can coordinate directly, deliver to families or organisations and serve several addresses in one quote, subject to assessment, capacity, access, schedules and receiving hours. We normally complete combined delivery and disposal the same day under those conditions. Call 15–30 minutes before arriving. Customers can arrange access, identify items and nominate a representative instead of attending.
- Check acceptance of dismantled goods and reassembly needs. Assess older or fragile items first. Agreed dismantling and reassembly are included. Ask about damage, pests, dimensions, access and appliances’ condition. Ordinary fridge and washing machine disconnection is available. Air conditioner removal needs assessment and may cost extra. Customers arrange installation separately.
- If goods are refused on delivery, contact the customer before proceeding. Agree any additional costs before arranging an alternative recipient, return or disposal. Provide transport receipts and delivery photos on request. Customers obtain donation certificates or acknowledgements directly from the recipient. We neither issue nor arrange these.
- Crossroads Foundation is the most frequent delivery organisation. Do not imply a partnership or guaranteed acceptance. Past deliveries include sofas, tables, chairs, beds, wardrobes, storage cabinets, appliances, office furniture, books, clothing and kitchenware. Common situations include overseas moves, local moves or replacements, handovers and office relocations, renovations or closures. Office furniture is the most common commercial donation. Hotel, school, retail and multi-truck corporate work depends on assessment, acceptance and availability.
- Keep the service pages focused on paid transport. The English guide covers recipient selection and acceptance. Verify recipient policies at source and distinguish donors booking transport independently from booking a receiving slot through GoodCity.

### Moving services and commercial exceptions (Phase 5E-2A-10I-7H-5)

- Use four booking steps after the hero. Keep quotation instructions visible and use separate specialist content. Request photos/video, both addresses and floors, stairs, lift transfers, carrying distances and parking at both ends, dismantling, packing and protection, dates, building rules, handover deadlines, items to keep, dispose of or donate, and extra stops.
- Free quotes usually within 10 minutes once sufficiently informed. Complex moves may take longer. Remote only for residential and small commercial moves. Large office and warehouse relocations can have a free inspection before quotation. Quotes valid seven days unless specified. WhatsApp anytime, normally reply during business hours in Cantonese, Mandarin and English. No 24-hour hotline.
- Recommend 2–3 days’ notice. Same/next day subject to availability and access, no urgent surcharge. Evening, weekend and holiday commercial moves subject to availability. Call 15–30 minutes ahead. Customers arrange permissions and lift bookings, we coordinate registration. Attendance optional with access and clear instructions. Confirm items, label by room or workstation, position at destination and sweep original property on request. Typical durations 1–2 hours small, 3–5 residential, one or several days large household/office, depending on load, route, access and dismantling.
- HK$980 minimum for small moves including single items, office and warehouse loads. Household starting packages HK$2,000/4,000/6,000, office HK$3,000/6,000/10,000 and warehouse HK$4,000/8,000/20,000. Retain package contents and quantities. Office crews typically 2–3 small and 6–10 medium/large, subject to assessment. Commercial packages include basic packing, protection and materials including boxes. Full packing/unpacking optional, requested beforehand and quoted separately. Residential packing/unpacking optional. Ten boxes HK$200 with complimentary bubble wrap, tape and markers.
- Include ordinary furniture dismantling/reassembly, stair carrying, extra carrying distance, lift transfers, transport and agreed protection in the quote. No standalone dismantling or separate stair/remote charges. Only parking and Discovery Bay vehicle entry against receipts. Reconfirm revised charges before work. Assess fragile furniture, pianos (WhatsApp quotes only), safes, antiques, glass, marble, appliances and gym equipment. No furniture hoisting, crane work or massage chair relocation. Decline unsafe routes. Customers disconnect and reconnect appliances and IT and empty and defrost fridges. Exclude hazardous chemicals, flammable liquids, cylinders, cash, jewellery, valuable documents, animals, perishables, frozen groceries and prohibited goods.
- One combined moving/disposal quotation is common. Multiple destinations, same-day truckloads, customer-arranged storage, accepted donation deliveries and prearranged packaging collection subject to assessment, capacity, access and scheduling. No storage provision or arrangements. HK only, all 18 districts including islands subject to access. Local freight forwarder deliveries only. No cross-border moves. Warehouse stock, ordinary shelving/equipment dismantling and reassembly, trolleys, manual pallet trucks and forklifts subject to assessment. Customers arrange specialist machinery disconnection and installation. 24-hour commercial logistics by arrangement, airport cargo transport only, customers/forwarders arrange customs and paperwork.
- Follow the Terms for cancellations, changes and claims. Non-refundable 50% deposit on cancellation. At least three days’ notice waives cancellation admin fee or first change. Otherwise HK$500, also each later change regardless of notice. New date subject to availability within 14 days of original. Free rescheduling for signal 8+ or black rain, assess amber/red for safety. Report damage or missing items before crew leaves. Accepted claims capped at lower of 10% paid invoice and HK$2,000. Never advertise insurance or satisfaction guarantees.
- Confirmed experience over ten years, 500+ moves, own trucks and trained crews. Partner logos do not imply endorsement. Use verified reviews only, never attribute a previous portrait to a different reviewer.

### Furniture disposal section widths

- Use the 68rem (1,088px) homepage width for photo-and-text sections, pricing and customer reviews. Allow for internal padding and carousel controls. Match pricing headings and body type to the collection process in both languages.
- On both language versions of furniture disposal, massage chair, sofa, mattress, bed, table and desk, wardrobe and piano services, cap final quotation content at 68rem (1,088px). From 800px, align the outer photo and copy edges with pricing, using equal columns and a 48px gap. Centre the photo vertically against the complete copy including the CTA. Below 800px retain the stacked layout and existing 1rem inner gutters. Check actual content bounds at 1,584px and 1,920px as well as tablet and mobile widths.
- Keep text-only sections and FAQs at a comfortable 48rem (768px) maximum. Keep full-width heroes and service-area banners. Centre disposal service card sections and their grids at 68rem (1,088px) maximum with 16px minimum side margins. Preserve the approved category layout for each route independently.
- Run `npm run check:consistency -- --card-widths` for the 14 paired services listed in `cardServices`. Measure every grid, including the second grid on computer recycling, electronic waste, scrap metal and yard waste pages. Check wrapping, clipping and alignment and compare category markup before and after edits.
- Avoid switching from narrow text to a wide photo row and back within one section. In furniture disposal pricing, keep the introduction, inclusions and terms aligned in the right column. Centre the left photo against all three together. Centre the heading above and actions below. On mobile, show the minimum charge before the photo, then inclusions, terms and actions.
- Treat these as desktop maximums. Preserve mobile gutters and stacking. Check actual content edges, line endings and photo centring against adjacent text at each breakpoint.

### Furniture disposal mobile review

- For all ten furniture sub-services in both languages, reuse the parent collection heading, step typography and deep orange counters. Below 800px keep the four steps and any quote link above the photo. Reset both grid axes when stacking. From 800px centre the right photo against the visible steps.
- Run the applicable localhost UI checks before release. Include the 767/768px and 799/800px boundaries and 820px alongside phone and desktop widths. Verify actual text bounds, column widths, wrapping and photo position. Page overflow alone misses collapsed grid tracks. Preserve the approved category layout for each route and compare the saved media, link and metadata fingerprints before accepting changes. Keep item-specific policies and FAQ counts independent of the parent.

- Align the bottom of each row’s item links, including cards with two separate destinations. Keep the approved catalogue layout unchanged.
- Check commercial examples and disposal options for readable mobile type and compact spacing. Keep service-area text and actions below the faded skyline on mobile.
- Consolidate overlapping FAQs into the relevant section or question. Preserve unique conditions, safety guidance, media and localised links. Verify expanded answers and rendered line endings in both languages.

### Google reviews on service pages

- Check the full Google Business Profile review inventory before selecting testimonials. Prefer original-language comments that explicitly describe this service and address different customer concerns. Label translations. Preserve names, dates, ratings and original wording. Never imply that a moving job was a disposal job or that a customer's timing is guaranteed.
- Reuse the furniture disposal review section after pricing, with the live Google summary and profile link. Keep selections independent by service and language. Use three relevant reviews when available, centre one or two when fewer qualify, and show only the Google summary when none qualify. Avoid repeating generic selections across services.
- Verify the complete text, full-review dialog when needed, and circular arrows on mobile when multiple reviews are present. Confirm desktop alignment, accessible labels and keyboard focus in both languages. Check the approved category layout for each route separately before updating any review-related fingerprints.

### Furniture item service areas

- Use the shared item-collection-areas block in both languages. Keep the full-width skyline and both fades. Align the body text to the first FAQ question at each width, using the same 50rem reading width. Below 768px place the copy below the photograph, centre the heading and action and left-align the paragraphs. Keep 40px before the FAQ heading on phones and 64px from 768px.
- Name the item, cover all 18 districts including the outlying islands, preserve local examples and district links, and request the estate or village and nearest accessible road for village houses, remote or restricted access. Follow the approved fee policy.
- Run the consistency checker across all 20 routes. Compare rendered text edges, action placement, skyline clearance, FAQ spacing and the unchanged category fingerprints.

### Homepage and main furniture disposal spacing

- On both languages of these four pages use 64px between major sections and 24px from headings to content. Below 768px use 40px and 20px. Keep related elements 16–24px apart on desktop and 12–16px on phones. Preserve centred photo and text pairs, internal card layouts and the skyline fades.
- Check visible edges including the last link or button, review cards, award banner and the full skyline. Avoid stacking margins and padding from both neighbours. Run the localhost consistency checker and verify the approved category fingerprints.

### Spacing on the 20 furniture sub-service pages

- Use the homepage spacing standard from the process through contact. From 768px allow 64px between major sections, 24px between headings and content and 16–24px within groups. Below 768px use 40px, 20px and 12–16px respectively.
- Measure visible section edges, including actions, testimonials, nested service rows and the start and end of the skyline. Keep the approved catalogue layout intact.
- For sofa and massage chair alternatives use equal-height sand cards per row, with centred 32px deep orange outline icons. Preserve the guide action outside the cards. Verify desktop and stacked mobile states with the consistency checker.

### Service paragraph spacing and sofa FAQs

- Check visible gaps between adjacent prose paragraphs in both languages. In commercial mattress collection, keep three paragraphs in order (premises, quote details and truckloads, full-clearance checks and video). Use 12px below 768px and 16px from 768px, with the photo centred against all three.
- State HK$980 once in sofa body pricing. Retain the same minimum for donation transport and the separate minimum per collection date in FAQs. Keep professional treatment, full plastic sealing and clear labelling explicit in both languages.

### Mattress service typography

- Match every mattress section H2 to the process heading and primary paragraphs, lists, FAQ questions and answers to the process steps and pricing copy. Use the shared collection size tokens and line heights. Keep emphasis, H1, controls, secondary labels and the approved catalogue layout intact.
- Compare rendered font sizes and line heights in both languages across breakpoints, including intermediate desktop widths around 1086px. Check the transition from pricing to mattress arrangements, wrapping, expanded FAQs and photo alignment.

### Whole-page release review for both homepages, furniture disposal pages and 20 sub-services

- Check the affected routes on localhost. Cover all 24 routes for a family-wide change. Review the full hero-to-footer sequence at desktop, intermediate desktop, tablet, 390px and 320px in both languages. Compare corresponding sections against approved references and each other. Preserve the approved catalogue layout and icons.
- Measure visible gaps at each transition, including headings, paragraphs, list ends, notes and buttons. Mattress quote lists need 12px before the explanatory note below 800px and 16px otherwise. Check actual text and photo centres, column edges, card heights, contrast, icons, inline link typography, hover/focus, review navigation and expanded FAQ content. Inspect short final lines and clipping with DOM ranges when screenshots are excluded.
- Read for redundant instructions, excessive detail, omissions, policy conflicts and unclear next actions. Inspect automated advisories, document legitimate differences and unresolved risks, and state coverage limits. Passing automation alone never constitutes editorial or visual sign-off.

- Inventory expected sections even when absent. Report review coverage for every route, distinguishing standalone quotations from the shared rating, count and carousel. Check both arrows where present. Require approved, relevant reviews before adding a section. Flag missing sections separately from styling defects and never infer approval from a green layout check.

### Furniture sub-service hover coverage

- All 20 furniture sub-services share the yellow text-link hover token. Preserve hero, category, button and guide-specific treatments. Test deep-orange links by rendered colour in both languages, including links inside collapsed FAQs. Require yellow with no underline on fine-pointer hover, normal colour on exit and visible keyboard focus. Report actual coverage per route and identify failing destinations.

### Phase 13C-5A internal spacing

- On both homepages, both furniture disposal pages and all 20 sub-services, separate ordinary consecutive paragraphs, paragraph/list transitions and list/follow-up notes by 12px below 800px and 16px from 800px. Allow 20–24px and 24–28px respectively from copy to a standalone primary button.
- Measure the last visible list item, card action padding and actual button edge. Check expanded FAQ answers and both sides of the 800px breakpoint. Keep headings, major section gaps, navigation labels, hero actions, award captions, side-by-side actions, aligned card links and the approved category layout for each route on their own component rules. Avoid additive margins.

### Phase 13C-5B collection typography

- Across both homepages, both main furniture pages and all 20 sub-services use the shared collection heading and body size tokens. Match primary H2s (including review section titles) to the process H2 at 1.2 line height and prose, lists, FAQ prompts and answers to step text at 1.6. Preserve language-specific font fallbacks and intentional weight changes.
- Check rendered size, primary family and line height at every audit width, including 1086px. Check inline links against their paragraph and card actions against peer links, including the paired bed links. Preserve H1s, hero and award treatments, navigation, buttons, secondary labels, reviews and guide card copy, compact cards and the approved category layout for each route. Recheck line breaks and spacing after scaling.

### Phase 13C-5C arrival eligibility

- Use 輕鬆等候 for the Traditional Chinese disposal step “Sit back and relax.” Keep the advance-call wording and preserve the separate hot tub dismantling step 上門拆卸.
- For paired disposal pages, follow the four furniture steps in order. Request a brief WhatsApp photo or video, give the usual free quote timing after receiving sufficient details, explain scheduling, then give the 15–30 minute advance call. Keep the bicycle photo exception. Link to the quotation checklist from the fourth step when the page has one. Keep detailed access questions outside the four steps. Never offer a pre-quote visit for ordinary garden waste.
- On all 35 disposal service pairs, bold the complete 10 minutes / 10 分鐘 in step two and 1 hour / 1 小時 in step three. Quotes are usual after sufficient details. Earliest arrival depends on availability. Retain installation, access, assessment and approval limits, including for massage chairs and hot tubs. Keep arrival separate from completion time.
- Phase 13N-4 keeps standard washing machine water and power disconnection explicit in both languages. Ask for photos to identify specialist work. Do not promise reinstallation or all dryer connections. Keep three localised disposal, donation and pricing guides before the 1,088px quotation checklist. Link step four to it. Retain four prompts for machine photos, visible connections, stacking or tight spaces, and address with preferred date. Check metadata names both appliances and describes paid collection and free quotes.
- For standard washing machine and dryer disposal, keep conditional one-hour arrival separate from the usual 30–60 minutes on site. Name both appliances in the Chinese types, recycling and FAQ headings. Verify three Google reviews after pricing.
- Run the bilingual process audit on localhost at 320, 390, 768, 799, 800 and 1440px. Check list width, step overlap, photo position, quotation targets and the approved category layout for each route. Review eligibility explicitly when adding a disposal route.

- For ordinary bed frame, bicycle, loose rug, mattress, outdoor furniture disposal, piano, sofa, table/desk, washer and dryer, and wardrobe collections, use the parent page’s conditional arrival sentence in step three in both languages. Keep access and scheduling constraints and any handover requirements. Separate arrival from time spent on site.
- The earliest arrival applies to standard collections only. Do not extend it to fitted carpet stripping, fixed installations, moving, demolition or donation transport. Retain massage chair access checks. For pianos request piano photos only in step one. Usually quote within 10 minutes after receiving enough information (收到所需資料後). Use the owner-confirmed conditional same-day arrival in as little as one hour for piano disposal. Keep next-day options and access requirements in the FAQ. End with the 15–30 minute call and checklist link. Keep dimensions, access and deadlines in the checklist. Classify any new route pair in the consistency checker before release.

### Phase 13C-5D line endings

- Keep original strings, spaces, links and the approved category layouts intact. Group only short closing phrases in collection prose. Preserve natural Chinese flow without paragraph balancing or fixed breaks. Allow natural wrapping for long English phrases in narrow cards and inclusions. Leave compact service names readable even when two lines are necessary.
- Measure rendered line endings and local overflow across all routes and widths, including open FAQs, headings and footer addresses. Treat lone Chinese heading characters or punctuation and clipping as failures. Inspect short English endings individually. Compare rendered text against a pre-change snapshot for wrapping-only work.

### Service review release checks (13F-2)

- On each service pair, verify the shared live Google score, five visible star positions, current count, logo and working Google profile link below the heading. Use three verified relevant service reviews, identify translations and check circular mobile controls. Never invent ratings, dates or portraits.
- Run npm run check:consistency for the 24 routes. Missing shared reviews block release of reviewed pairs including sofa, mattress, bed, wardrobe and table/desk. For each remaining service, add its pair to the required set before release. Use npm run check:consistency -- --all-reviews to enforce coverage across the whole group.
- Check production independently after publishing. Compare the live and local rating block and three cards in each language, and report older public versions separately. Preserve the approved category layout for each route. Verify every media and link difference before updating only the approved route fingerprints.
- Fetch original Google createTime values when selecting reviews. Verify a visible date on each card and match translations to the same source date.

### Service-specific copy and quotations

- Base the quotation request on owner-confirmed customer enquiries. Share visual components without copying unrelated moving, furniture or clearance instructions into other services.
- Most bicycle enquiries cover one or two bikes. Photos of the bicycle and the route out are usually enough for a WhatsApp quote. Keep booking details separate. Omit weight, condition, sweeping, wrapping, protection and dismantling from pricing and quote requests. Keep the free, no-obligation line and button. Use the same photo request in step one and the standard conditional one-hour arrival step. Keep bulk assessment and authorisation in their own section. Do not promote combined collections or require handover, goods lift or full-clearance details for routine bicycle quotes.

### Card section headings

- Centre the section heading above each disposal options or item-type grid. At every checked width, measure each rendered text line with DOM ranges against the midpoint of the outer card edges, allowing 2px for rounding. Full-width heading boxes and equal card widths alone cannot confirm text alignment.

### Final quotation buttons (13J-3)

- End every dedicated service quotation checklist with a visible yellow WhatsApp button inside #quote-checklist, after the instructions. Reuse the pricing .cta link to https://wa.me/85298477838 with the label “Get a WhatsApp quote” or “WhatsApp 查詢報價”. The floating, pricing and contact links do not count.
- Register new checklist pairs in quoteRoutes in scripts/check-consistency.cjs. Verify both languages, the destination, button label, icon, spacing, keyboard focus and mobile tap area (at least 44px high). Preserve the approved category layout for each route.

### Carpet removal (13K-3)

- Keep both carpet pages under Junk Removal. Only loose rugs qualify for conditional one-hour arrival. Confirm fitted carpet and large office timing after assessing access and fixings. Preserve the distinction between lifting glued carpet and removing adhesive or repairing floors.
- Centre the short furniture link sentence 24px below the three carpet cards. Balance mobile wrapping and verify one line on desktop. Keep the deep orange link, yellow hover and keyboard focus.
- At every audit width use rendered text ranges from the heading through the last paragraph to check each side photo in the fitted carpet, office and recycling sections. Allow 6px for font metrics. Centre the shorter column without fixed offsets. Check stacked photos for overlap. Keep the approved catalogue layout unchanged.

### Disposal page consistency checks

- Preserve the completion-video policy in both main FAQs. It applies to full flat or office clearances only. Keep routine item quotation checklists short.
- In the fitted carpet card retain wool, nylon, polyester, polypropylene (olefin), stain-resistant styles and loop, cut and cut-and-loop pile. Keep the adhesive and floor repair exclusions separate.
- In piano handling guidance, ask about lift and floor protection requirements and include agreed protection in the quote. Keep stair carrying in the agreed quote without a per-flight surcharge. Do not promise specific wrapping materials for every job.

- Keep the minimum-charge question in both furniture disposal FAQs. One agreed collection has one HK$980 minimum across all items, including multiple truckloads for that job on the same day. Collections on different dates each have their own minimum. Verify the expanded answer in both languages whenever shortening pricing or FAQ copy.

- For disposal quotes, factor disclosed remote locations, restricted vehicle access and carrying distance into the agreed price. Never describe a separate remote-area, Lamma Island or additional transport fee. Only actual parking and Discovery Bay vehicle entry fees are reimbursed against receipts. Keep these exceptions in pricing and use service-area copy for access arrangements.
- In both main FAQ pages, keep the 50% booking deposit, remaining 50% after completion, all six payment methods and the credit-card-only 4% surcharge together.

- Check the English homepage Furniture Disposal card title on one line, including at 320px. Keep two columns with enough room for the longer title, the existing type sizes and wording.
- At every audit width keep Chair Removal, Furniture Removal, chair recycling, collection works, bicycle collection and disposal guidance together in their corresponding English headings or piano guidance link. Check actual line endings and overflow. Leave natural wraps in other short card labels and the shared footer as manual advisories. Preserve the approved category layout for each route.

- Give table and desk preparation instructions their own heading. Centre the item types heading immediately above the three cards in the same section.
- End each final quotation checklist with a visible WhatsApp button after the instructions. The floating shortcut does not count.
- On both carpet pages keep the HK$980 minimum, fitted carpet pricing factors, three inclusions and receipt-based exceptions. Omit the operational checklist about rolls, truck capacity, furniture and building protection from pricing. Keep office access rules in the office section. Ask for photos, address, approximate fitted area and visible fixings, then show the WhatsApp action without repeating the free quote message. Limit fast arrival to loose rugs.
- Review the process and pricing H2s alongside the four steps in each language. Use “How … works” and “How much does … cost?” for English carpet and appliance pages. Use 上門清走…的流程 and the approved pricing question (地毯要多少錢？ or 電器如何收費？) in Traditional Chinese. Preserve the loose-rug restriction on fast collection.
- On appliance pages, distinguish paid collection from free quotes through pricing and the quotation steps. Follow the final checklist directly with the WhatsApp action, without repeating the free quotation or booking decision.
- Link Traditional Chinese item FAQ buttons to /zh/常見問題/ without an English label. Verify the destination is live before releasing those links. Check each changed link against the previous baseline before updating fingerprints and preserve the approved category layout for each route.

### Fitness and recreation services (13R-2)

- Pair English and Traditional Chinese. Exercise equipment, treadmills and trampolines/playsets belong under Junk Removal. Pool tables belong under Furniture Disposal. Keep the approved catalogue layout unchanged.
- All four are paid collections even in working condition. No purchase or free collection. Keep the HK$980 minimum, remote quotation, conditional fastest arrival, advance call, receipt exceptions and payment terms. Never add business-hour qualifiers. Keep customer-arranged charity acceptance and conditional recycling.
- Assess gym equipment and treadmill relocation including dismantling, transport and feasible reassembly. No dismantling alone. Assess whole commercial gyms, multi-gyms, weight stacks and removal of ordinary wall/floor fixings. Separate structural work and repairs.
- Accept broken, non-folding and unpowered treadmills. Assess commercial and medical rehabilitation models. Exclude contaminated equipment.
- Pool tables are disposal only. Assess full-size slate, professional snooker and antique tables. No relocation, restoration, preservation guarantee, reassembly, levelling or felt replacement.
- Assess freestanding and bolted equipment including school and commercial playgrounds. Concrete foundations and structural work are separate. Customers drain inflatable and above-ground pools first. Agree sand volume and handling in advance.
- Run the preservation check on both languages and confirm local menu photos, breadcrumb parents, policies, reviews, links and responsive layout before release.

### 13R-5 bilingual recreation checks

- Keep the three fitness equipment groups and the visible assessed moving section. Request access photos for both addresses. Keep reciprocal treadmill and fitness links, separate bicycle guidance and localised moving links. Preserve 棄置跑步機服務 as Chinese title and H1. Keep fault coverage in the hero and checklist, access and stuck inclines in the main section.
- State disposal-only limits for all pool tables, including antique component risks. Keep independent donation arrangements in the FAQ. Link to the localised seven furniture disposal options instead of promoting donation transport here.
- Separate fixed and commercial playground scope from garden equipment. Keep draining and sandbox questions separate. Retain the approved category layout for each route and approved hero, process, pricing and detail photos.
- Check with --recreation and --preservation. Verify the selected reviews separately from the Google rating. Treat an unavailable summary as unverified, never hardcode one or present general clearance feedback as a specific job.

### Phase 5E-2A-10I-13S-2 — household and outdoor services (owner confirmed)

- Household Junk / 家居垃圾, BBQ Grills / 燒烤爐 and Garden Waste / 園藝廢物 belong to Junk Removal / 清理垃圾 in both menus and breadcrumbs. The Household Junk photo links to /trash-removal/ or /zh/家居垃圾處理/. Keep the parent and View all links on Junk Removal. Preserve the approved category layout for each route, omitting the former yard-items component.
- Household collection covers one-off bags of non-hazardous belongings, even one bag without furniture. No regular domestic rounds, food, expired groceries or hazardous materials. Preserve the battery guidance, FEHD alternatives, holiday rates, cancellation and payment terms. Keep whole-property and commercial clearance on the parent page.
- The HK$980 minimum applies even to one portable grill. Include ordinary dismantling with collection. Assess fixed grills first and quote structural work separately. Assess restaurant grills and commercial smokers by dimensions, weight, access and disconnection. Customers arrange gas disconnection in advance. Never disconnect gas or take cylinders. Refer customers to approved LPG distributors and localised EMSD guidance. No DIY instructions. Grills must be completely cool and emptied of loose charcoal, ash, food and fuel. No deep cleaning required.
- Garden collection includes plants in pots, separately bagged soil and sand subject to weight and volume, and agreed gathering and bagging of loose material. Quote stones, broken pots, fencing, artificial grass and landscaping debris separately. Distinguish collecting fallen branches and excavated stumps from cutting or pruning standing trees, stump grinding and root excavation, arranged separately after assessment and quotation. Preserve post-typhoon and Christmas tree preparation, paid plant relocation and customer-managed recycling. Do not offer composting, plant rehoming or Y·PARK delivery.
- Run node scripts/check-consistency.cjs --outdoor with Playwright available and the local server on port 3000. Check both menus and all six routes at desktop, tablet, 390px and 320px. Compare saved categories before updating any reference. Keep timing conditional and never add a business-hours qualifier. Use genuine Google reviews for the tasks they describe without implying item-specific jobs.

### Phase 5E-2A-10I-13S-5 — bilingual collection pages

- On household junk, BBQ grill and garden waste pages, ask customers to confirm outlying island transport before booking. Link to the matching language’s Locations page. Keep the one-off household exclusions and customer-arranged gas disconnection explicit.
- Assess separately bagged soil and sand by weight and volume. Quote plant relocation separately. Keep the separate assessment and quotation beside standing tree and stump work. Self-bagging may reduce costs but savings are not guaranteed. Use the matching EPD Y·PARK page for customer-managed recycling.
- Use “Related services and guides” / “相關服務及指南” for mixed cards. Match each service’s three destinations in outdoorGuides. Use the Traditional Chinese GREEN@COMMUNITY directory where there is no paired recycling article. Check destinations, fragments, the approved category layout for each route and the six rendered pages before refreshing approved fingerprints.

### Phase 13S — FAQ editorial review

- Review the collapsed list and each expanded answer in both languages. Compare questions against the main page and merge overlapping customer needs. Flag more than eight FAQs for editorial review, without automatically cutting useful details. Avoid attracting enquiries for unsupported services. Check native accordion behaviour, heading wraps, links and the next section at all four widths.
### Phase 5E-2A-10I-13T-2 — disposal FAQ consolidation

- This supersedes earlier per-service FAQ placement and count rules. The two main FAQs own payment, cancellation and rescheduling, buying and free collection, general donation, mixed loads, access, attendance, additions and completion evidence. Keep 15 questions in each language unless a change is approved. Distinguish enquiry hours from collection times. Videos apply only after a full flat or office clearance.
- Keep service-specific conditions where customers need them. Preserve the furniture minimum FAQ, all price disclosures, safe handling, disposal-only limits, unusual access requirements and charity exceptions. Never hide an exclusion by moving it to a general answer. Keep data erasure and hazardous battery exclusions with the relevant equipment.
- Household junk retains three questions on exclusions, preparation and combined items. Keep one-bag pricing, one-off scope, walk-up guidance through the main FAQ, holiday rates and enquiry hours. BBQ retains two questions on built-in units and damage. Keep gas safety visible. Garden retains six, including pickup, debris, specialist work, recycling and combined loads.
- Do not fill a quota. Compare meaning across services before adding a question. Preserve localised links and check the More FAQ action. Apply the approved category layout for each route. Run npm run check:consistency -- --preservation against localhost for all 35 pairs and both main FAQs. Inspect expanded answers and adjacent content at 1440, 768, 390 and 320px. Review every difference against dated local and production baselines before updating approved fingerprints.

### Phase 5E-2A-10I-13T-5 — paired disposal FAQs

- This replaces the earlier FAQ counts and quota guidance. Maintain at least five distinct service questions per language, normally five to seven. Keep the approved counts in localFaqCounts. Review both the question and the expanded answer for overlap with the main copy. Split multi-topic answers or move details before adding more text. Keep safety limits visible and shared policies on the main FAQs.
- For tyres, garage and car park collection requires permission and suitable access. Customers must arrange removal from wheel rims before collection. Never offer mounted tyre collection or imply the crew removes rims.
- Keep pool table disposal, antique component risks and independent donation transport and reassembly separate. Lead trampoline FAQs with the equipment itself. Check the 70 service routes plus both main FAQs, including expanded mobile answers and unchanged category markup, before release.

### Phase 5E-2A-10I-13U-2 – specialist collections

- On both language routes for glass, baths and hot tubs, renovation debris, scrap metal and tyres, keep four timed steps, pricing, three selected Google reviews, service details, areas, service-specific FAQs, the approved route-specific categories, three localised guides, WhatsApp checklist and contact in that order. Run the process and preservation audits for both languages.
- Ordinary glass, scrap metal and loose tyres have a HK$980 minimum even for a single item. Scrap removal is paid. We do not buy metal. Exclude lead, chemical containers, cylinders and contaminated items from ordinary scrap.
- Assess fixed doors, mirrors, panels and shower screens for safe access. Exclude scaffolding, rope access and high-rise exterior glass. Assess structural work and reinstatement separately.
- Quote renovation waste separately by material, weight, quantity, access and disposal without a published minimum. Assess loose and bagged loads. Include agreed packing, carrying, loading, transport and appropriate disposal charges. Exclude asbestos, hazardous chemicals, contaminated materials and other hazardous waste. Never suggest a surcharge makes these acceptable.
- A tub can be removed on its own. Assess built-ins and arrange appropriate specialist water and electrical disconnections after assessment. Quote waterproofing, tiling, repairs and reinstatement separately. Customers must drain the tub before the visit or request assessment first if unable. Do not invent a minimum.
- Require tyres off rims before collection. Garages and car parks require permission and access. Assess heavy truck tyres, commercial quantities and other rubber parts individually.

### Phase 5E-2A-10I-13U-5 – final bilingual checks

- Keep glass dimensions optional, with photos only from a safe position. Keep bath drainage, disconnection and separate repair terms. Include upper-floor access in the renovation FAQ and agreed disposal charges beside pricing. Explicitly exclude chemical containers in the metal FAQ. Ask for photos of tyres already off their rims.
- Preserve 上門回收廢鐵 and 鐵架回收 with paid collection wording. Keep British tyre spelling in ordinary copy and the established /tire-recycling/ URL. Use 貨用升降機 in the renovation instructions.
- Keep three distinct guide thumbnails per row, matching the linked subject. Link baths to outdoor furniture and residential demolition, renovation to residential demolition and the waste handling section, glass and metal to furniture and recycling, tyres to junk removal and recycling. Keep local pricing last. Check actual fragment targets in both languages.
- Preserve the approved photos, the approved category layout for each route and three selected reviews per service, including translation labels. Check mobile review wrapping without changing customer wording. Run process and preservation audits before release.

### Phase 5E-2A-10I-13V – bilingual disposal navigation

Keep all 35 disposal destinations available across Junk Removal, Furniture Disposal and Appliance Removal in desktop and touch navigation in both languages. Keep 13 distinct Junk Removal / 清理垃圾 cards with Household Junk first, including Glass, Bathtubs & Hot Tubs, Renovation Waste, Scrap Metal and Tyres. Use the paired routes and existing approved photos. Menu placement is independent of breadcrumbs and the approved category layout for each route.
Run node scripts/build-menu-thumbnails.cjs when changing thumbnail sources. Run npm run check:consistency -- --menus on localhost for both languages at 320, 390, 768, 1024 and 1440px. Check photo loading, destination coverage, panel fit and access to View all. Run the preservation audit separately for the approved category layout for each route.

### Phase 5E-2A-10I-14B-2C-2 – required sections and editorial sign-off

Before editing a service or location page, list the sections and actions expected from the closest approved reference. Compare that list with the rendered route, including conditional or shared content. Record intentional omissions. An unchanged snapshot cannot reveal a section that was already missing.

- Technical review. Check section order, all required destinations and fragments, three distinct selected reviewers where applicable, a visible Google rating, stars and profile link, mobile review controls and protected category markup. Report unavailable Google data separately and never invent a score.
- Editorial review. Read the sibling headings together and check they answer the section heading at a consistent level of detail. Preserve service limits and local access details. Match each photo subject to the heading, check for overlapping scenes even when filenames differ, and check contextual links. A filename or passing test alone cannot establish relevance.
- Visual review. Compare heading span and alignment, photo side and size, inclusion list, fees and both pricing actions with the reference. Check actual widths, reading order, wrapping and controls on desktop, tablet and mobile. Report technical, editorial and visual results separately.
- For English Discovery Bay use Furniture Disposal as the pricing reference. Keep the four approved collection cards, the local vehicle entry and parking disclosure, three relevant reviews without attributing them to Discovery Bay, five local FAQs, the route-specific catalogue, guides and quotation checklist. Run npm run check:consistency -- --discovery-bay on localhost. The default checker includes this audit. Add equivalent route checks when refining further pages and preserve approved exceptions. Never regenerate a protected fingerprint simply to clear a failure.

### Discovery Bay booking process

Use “How collection works” and the four Furniture Disposal step labels in order. Request photos or a short video of the items. Keep development, block, floor and date in the quotation checklist. Emphasise the usual 10 minutes once details are sufficient and arrival in as little as 1 hour, expressly subject to both availability and vehicle access. Keep the 15–30 minute advance call and quotation jump in step four. Run both --process-audit and --discovery-bay with the consistency checker. Discovery Bay is an additional English location route outside the 35 disposal pairs.

### Discovery Bay FAQ placement

End the English Discovery Bay FAQ with the centred More FAQs link to /faq/ immediately after the last question. Keep the Islands District link with vehicle access. Show vehicle entry and parking at cost against receipts in pricing. Leave credit card surcharges, cancellation and rescheduling policies to the main FAQ and Terms pages. In the discovery-bay audit measure the rendered link centre against the accordion, its height and the gaps to the last question and next heading against Furniture Disposal across mobile, tablet and desktop. Checking only the wrapper or link destination is insufficient.

### Discovery Bay collection cards

Place the four cards immediately after “What we collect” with no introductory paragraph. Keep household and appliance links in the approved route-specific categories and Junk Removal in navigation and the footer. The main FAQ covers routine rubbish, food and hazardous waste exclusions. Request pest details in the final quotation checklist and link renovation waste from the separate quote disclosure in pricing. Check these placements with --discovery-bay.

### Phase 14B-2F – Discovery Bay and pricing policy

Apply the Discovery Bay safeguards to both /locations/discovery-bay/ and /zh/服務地區/愉景灣/. Compare each page with the matching Furniture Disposal reference. Preserve local examples, confirmed vehicle access conditions, the two pricing disclosures, the approved category layout for each route in each language, localised service links and the three selected reviews. Keep last-day items in the flat clearance card. Cover deadlines, access restrictions and prior donation acceptance in the handover FAQ.
Both pricing pages must explicitly exclude food waste, leftovers, expired groceries and hazardous materials (廚餘、剩菜、過期食品及危險物品). Never suggest these can be accepted after checking quantity, contents or packaging. Run npm run check:consistency -- --discovery-bay to check all four local routes and --process-audit for the paired processes.

### Phase 14B-2G – Discovery Bay search intent

Keep both services and the location in the single H1, title and description on each Discovery Bay route. Use Junk Removal and Furniture Disposal in Discovery Bay and 愉景灣清理垃圾及棄置傢俬服務. Keep the opening line useful to customers and avoid repeating both service names in every heading. Review English and Hong Kong Traditional Chinese independently. Preserve approved timings, access conditions, local details, five FAQs and the approved category layout for each route. Separate necessary corrections from optional styling or synonym changes.
Run npm run check:consistency -- --discovery-bay. Verify three English and two Chinese hero lines, subtitle clearance, CTA bounds and actual reading order at 320, 360, 390, 768, 1024 and 1440px. Compare both pages with their matching Furniture Disposal reference and report editorial decisions separately from automated results.


### Phase 15C-2 — Junk Removal / 清理垃圾

Keep both parent URLs, titles and H1s. Use mixed one-off loads and property clearance as the main focus. Keep the four-step quotation jump, pricing before clearance examples, mixed-load and separate-date minimums, receipt exceptions and conditional combined moving costs. Preserve the owner’s original hero, award and clearance films. Distinguish separately quoted renovation debris from packaging. Exclude regular domestic rubbish, food and hazardous waste. Keep six clearance FAQs, the approved route-specific categories, three localised guides with previews, then the five-point remote quotation checklist, WhatsApp action and contact details. Run npm run check:consistency -- --junk on localhost and verify both languages against Furniture Disposal.

### Phase 15C-5 — Junk Removal / 清理垃圾

- Use the shared Google summary and three reviews directly after pricing and before property clearance. Keep Jonathan K., D S Mun and Gary Lui, label Chinese translations and avoid a duplicate standalone testimonial. Never hardcode the aggregate rating.
- Keep Step 3 actionable and the fastest arrival conditional on availability and access. Confirm revised charges before work if items or access change. Qualify combined same-day service in metadata. Preserve confidential document and data destruction exclusions.
- Keep the approved household-items photo in the final quotation section. Run npm run check:consistency -- --junk for both pages. Check both hero actions at 375px and 390px and around the stacking breakpoint. Check actual line endings, expanded answers and mobile review navigation. Keep the approved catalogue layout unchanged.

### Phase 15C-6 — Bilingual Junk Removal release checks

- Use the Furniture Disposal Hong Kong Commercial Times Business Awards 2024 banner (香港商業時報企業大獎 2024, 最傑出運輸服務) between the clearance videos and recycling. Verify the artwork decodes, is centred at a maximum of 1,088px and has a visible localised caption. A standalone award sentence fails this check.
- Measure every section transition, including the last photo or action and the next heading. Allow 64px between sections and 24px below the pricing heading, reducing to 40px and 20px below 768px. Distinguish the skyline’s internal padding from external spacing.
- Compare H1, H2 and H3 wording with the actual content and search intent in both languages. Preserve home, office and warehouse coverage, use short specialist labels beside descriptive links and keep the retained category descriptions intact. Review narrow line breaks separately. Run npm run check:consistency -- --junk and report editorial findings separately from automated checks.

### Phase 15C-7 — Junk Removal service cards

Keep six bilingual cards in the approved display order (Household junk, Carpets and rugs, Exercise equipment, Garden waste, Renovation waste and Scrap metal). Use the corresponding service photos and localised destinations. Preserve the separate renovation debris quote and contextual furniture and appliance links in property clearance. Keep the approved catalogue layout unchanged.

Use a single native link covering each card, a service-specific accessible name, a visible keyboard outline and a deep orange View details → or 查看詳情 → action with yellow text on hover. Verify two columns below 1024px and three at 1024px and above, including 320px, plus image decoding, hit targets and aligned actions with --junk and pointer checks.

### Phase 15C-8 — Junk Removal width audit

Run the focused --junk check on localhost. Add --width-audit for cross-service layout changes. Compare both languages with Furniture Disposal. Verify every section from hero to footer, including inner rows, actual images, text columns and guide cards. At 1491px and 1440px the disposal row and guide grid must align with the centred 1088px process and award. Below 1120px use 16px outer margins. At 900px and above, centre the disposal photo vertically beside the text with a 40px gap. Below 900px check the stacked photo and text separately.

Preserve full-width hero and skyline backgrounds, the narrower tablet award and skyline content, video grid (620px maximum, 288px stacked), FAQ (800px), categories (704px), contact (896px), mobile guide scrolling and footer layout. The quotation section adds 16px inner padding below 800px. Keep the category fingerprint check independent of width checks. Extend junkWidthIssues when adding a section.


### Phase 15D-3 · Main demolition and reinstatement pages

- Check /demolition-and-restoration/ and /zh/清拆服務/ together with npm run check:consistency -- --demolition-parent. Preserve the approved category layout for each route independently. Leave specialist pages and the full price guides separate.
- MWC 80/2010 belongs to an associated company under the same management according to the owner. Never attribute registration to Speedy Move, name the associated company or imply an independent lookup. Use the family, owner and business figures in 15D-14A-23. The demolition contractor provides HK$10 million third-party liability and employees’ compensation insurance on accepted jobs.
- Keep free preliminary estimates and assessments, usual written quote within one working day of assessment with complex jobs taking longer, no fixed minimum, contract-specific deposits and advance approval for extras. Preserve seven price and duration examples, permission-dependent night work with 20% extra 10 pm–7 am, agreed waste charges, separately assessed common areas and specialist work. Maintain exclusions for asbestos and hazardous industrial waste. Workmanship cover only if contracted, up to one year. No immediate response guarantee.
- Keep four steps, pricing and both actions, six genuine testimonials with portraits (no Google attribution), eight working service tabs, handover comparison, three projects, separate credentials, partners, coverage, six matching visible and structured FAQs, five quote prompts and contact. Verify case rows and split sections at 1088px desktop and expand disclosures on mobile without screenshots.

### Phase 15D-4D · Demolition parent spacing and project cards

- Run npm run check:consistency -- --demolition-parent on both languages. Measure every transition from the last visible content to the next heading, excluding inactive tabs and closed answers. Use 64px from 768px up and 40px below. Include the actual testimonial row or carousel and contact heading. Keep the skyline immediately after the partner grid with its own internal picture spacing and fades.
- Keep the three genuine project photos and descriptive alt text without captions. Centre cards at 896px maximum with 24px gaps. At 768px and above, the photo fills the right 45% flush to the top, bottom and right edges. Below 768px it spans the full card width below the text. Allow taller cards for wrapped text, never clip it. Measure unused space above and below the copy. Check stacking on mobile, including at 320px. Preserve the six owner-confirmed five-star testimonials and the approved category layout for each route.

### Phase 15D-6 — Guide cards and reviewed references

- Keep both Furniture Disposal guide sections on the shared `data-shared="blog-teaser"` styling. Measure from the bottom of the category grid to the guide heading (40px mobile, 64px desktop), then to the cards (20px mobile, 24px desktop). Compare headings, excerpts, bottom actions and settled hover colours with the corresponding homepage. Only the action and arrow change colour.
- Keep the Chinese homepage guide endings 「的安排。」 and 「適合重用。」 together. Check actual line endings at 375, 390, 768, 799, 800 and 820px.
- Compare guide covers by article path. The English appliance card linking to /how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#collection-points specifically uses /furniture-disposal/facilities-exterior.webp. Do not extend this exception to other pages, fragments or covers.
- Compare both saved reference files against approved changes before updating specific fields. A production match alone is insufficient approval. Preserve category fingerprints and verify the category selection on each page. Run --main-services, --process-audit and --demolition-parent for this batch.

### Phase 15D-7 — Demolition parent dimensions

- On both parent routes centre the service tabs and final quotation at 1,088px maximum. Align the comparison text and table with the 896px project cards. Maintain at least 16px outer margins.
- At 768px and above keep the eight service panels and three project cards at least 384px tall. Keep the tab row stable when switching panels and allow longer text to expand the layout. Preserve the flush photos and 45% project photo width. Keep mobile heights content-driven.
- Match the Furniture Disposal quote layout. Stack the photo above the checklist below 800px with a 16px inner inset. At 800px and above use two equal columns with a 48px gap. Check actual photo and list bounds at 768, 799, 800 and 820px. Run npm run check:consistency -- --demolition-parent without screenshots.

### Phase 15D-9 — Demolition policies across all ten language pairs

- Run npm run check:consistency -- --demolition-policies and --demolition-parent on localhost. Use the paired routes including prices, projects and FAQ pages regardless of template. Check body copy, disclosures, search and social descriptions and rendered JSON-LD. Keep policy wording consistent when answering a question independently.
- Attribute MWC 80/2010 only to the associated company under the same management, as confirmed by the owner. Omit bare registration numbers from promotional descriptions. Use the attributed experience standard below. Never imply independent verification.
- Exclude asbestos removal. Suspected asbestos requires specialist assessment before work starts. Never offer asbestos handling as a chargeable extra. Retain separate exclusions for chemical and hazardous industrial waste.
- The 20% surcharge applies to permitted work from 10 pm to 7 am. State building rules and required statutory permissions separately from commercial rates. A message may be sent at any time. Do not promise around-the-clock support or immediate replies. Workmanship cover applies only when specified in the contract, for up to one year.
- Preserve prices, durations and the approved category layout for each route. Verify both languages with disclosures open at mobile, tablet and desktop widths.

### Phase 15D-10B — Completed section review

- Read both rendered pages from hero to footer after edits. Include disclosures, all tabs and expanded FAQs. Compare parent copy with specialist pages. Review the text before and after every table and each example for repeated meaning. Keep a supporting sentence only when it answers a distinct question. Record where any retained condition or action moved.
- Keep the demolition comparison table standalone. Put free assessments including small jobs in step 2, itemised landlord quotes in the handover FAQ and project locations in the case cards. Keep the coverage banner focused on the 18 districts and access arrangements.
- Compare credentials with Moving benefits. Use four decorative 32px deep-orange outline icons aligned with the headings, with copy aligned beneath each heading. Check the photo against the entire text column. Keep 僱員補償保險 together. Review paragraph endings by rendered line, including at 1312px, 390px and 320px.
- Run --demolition-parent and --demolition-policies. Report measured results separately from the editorial review. The checker covers known duplication patterns and selected lines. It cannot decide whether every section adds useful context.

### Phase 15D-12 — Specialist demolition pricing photographs

- Run npm run check:consistency -- --demolition-layout on all ten English and Traditional Chinese pairs alongside --demolition-parent and --demolition-policies. Include the FAQ and projects routes regardless of template.
- On home, shop, restaurant, office and unauthorised structure demolition pages, let the pricing photograph follow its grid column from 1024px up. Check both left-column photographs on each price guide and the right-column photograph on each specialist page. Keep the 3:2 cover crop and centred alignment. A fixed minimum height can force the photo wider than its track. Preserve the stacked layout below 1024px.
- Measure the image, wrapper and actual grid column independently, even when the viewport has no scrollbar. Check 1023, 1024, 1025, 1064, 1080, 1108, 1120 and 1140px alongside mobile, tablet and wide desktop widths. Never hide overflow to pass the check.

### Phase 15D-14A — Home demolition and public housing reinstatement

- Run --demolition-policies and --demolition-layout. Read both language pairs in order including expanded FAQs. Track editorial, search, links, policies, media and layout separately. Technical passes alone cannot sign off copy.
- Keep four steps, local pricing and reciprocal housing links, one price example per size, targeted FAQs and a five-item quotation checklist. Preserve public housing search wording, official tenant repair charges and moving-out links. Only contact the estate office with permission. Keep original fixtures distinct from additions, and warn about incomplete handover deductions.
- The HK$980 minimum applies to furniture collection alone. HK$12,500 starts the agreed 300 sq ft strip-out, with extra repairs priced separately. No fixed demolition minimum. HK$12,000 starts one kitchen and bathroom together. HK$14,500 starts two bedrooms and a living room excluding kitchen and bathroom. Assess retained fittings first.
- All sizes include basic clearance and agreed completion and waste records. Deep cleaning is separate. Agree completion photos or video in advance. Walk-up charges apply to the area demolished only. Confirm remote scope before a final quote. Validity follows the written quote. Offer insurance copies before signing. Agree extra visits outside scope in advance.

### Phase 15D-14A-2 — Content retention before simplification

- Compare the old and proposed rendered copy by customer question in both languages. Map each unique example, price condition, risk and handover action to its retained location. Explain any intentional removal. Preserve practical guidance even when merging duplicate introductions. Review expanded FAQs and the complete section after edits.
- Home demolition needs full versus partial scope, layered flooring costs, renovation versus rental repairs, approval lead time, protection of retained items and common areas, dust and noise restrictions and final inspection checks.
- Public housing needs examples of original versus tenant-installed fittings, responsibility for fixing holes and damaged tiles, and time for lift restrictions, inspection and repairs before key return. Keep official links and agreed pricing distinctions.
- Run --demolition-policies and --demolition-layout. Review changed language against the underlying meaning before adjusting any wording assertions. Do not treat keyword checks as editorial sign-off.

### Phase 15D-14A-3 — Permanent service copy review

- Before any service rewrite, capture both rendered versions including expanded answers. Record dated Search Console query and page comparisons, competitor coverage and a bilingual inventory of each distinct scope item, material, example, exclusion, cost condition, safety constraint, responsibility, evidence, link and CTA. Use the approved design reference for presentation only.
- Map each fact to a named destination in both languages and mark retained, moved, merged, corrected or removed. Justify every unique removal against the original and owner-approved policy. Review this map before editing and reconcile with actual rendered copy afterwards. Compare totals, section order, headings, FAQs, links and omissions in the report.
- Count rendered main p, li, tr, blockquote and h3 text consistently, including closed FAQ answers. Use English whitespace tokens and Traditional Chinese Han characters separately. For every future pair register the pre-edit counts with reviewServiceReduction in the relevant checker audit. Flag reductions over 20% for editorial review. Over 35% requires explicit approval before applying, unless the owner already authorised that reduction. Never pad copy to pass. Preserve historical counts, record the rationale and approval before changing a reference. Do not roll it forward after incremental edits.
- Recheck the complete section, mobile reading order, links and photo alignment before sign-off. Report checker results independently from remaining editorial risks. Run --demolition-policies and --demolition-layout for demolition. A keyword match cannot establish factual equivalence.

Home Demolition inventory (English / Traditional Chinese)
- Historic pre-14A counts 2,001 / 3,427. Immediately before 14A-3, 854 / 1,399. Reference for future cuts after this restoration 1,205 / 1,960. The current task adds content. Historical differences remain visible and are not an approval for future cuts.
- Booking retains free assessment and timing. On-site sequence now covers utilities, drain protection, clearance order and waste. Service cards restore material and appliance examples. Full versus partial scope includes retained fittings and comparable flats. Preparation separates rental consent and repairs from renovation drawings and includes access and noise. Completion covers written objections, photos by agreement and disposal records. Contractor section retains separate professional appointments. Quote checklist restores carrying route, floor level and privacy.
- Pricing keeps all full and partial examples, conditional night work and walk-up scope. FAQs cover remote quote limits, occupancy, structure, waterproofing, recycling and donation, timing, other trades and retained fittings. Local links cover parent, projects, furniture, public housing, unauthorised structures, prices, service areas and FAQ.
- Merge repeated definitions and remove generic introductions and repeated fee examples. Project locations belong in the linked project gallery. Do not restore area-based deep cleaning, unconditional certificates or a compulsory visit for every final quote. These conflict with confirmed policy.

### Phase 15D-14A-5 — Demolition service standard

1. Start with SEO and customer intent before outlining or editing either language. Compare exact-page Search Console results and queries against the prior equivalent period, inspect competing site URLs and specialist competitors, note thin data and establish what belongs on each route. Keep broad contractor terms on the parent, residential renovation and rental handover on Home, estate requirements on Public Housing and detailed rates on Pricing. Recheck titles, single H1, descriptions, canonicals, language alternates and contextual links after rendering.
2. Use the Demolition parent for service family styling and Home Demolition for specialist depth. Adapt to each property type. Never impose a disposal template or word target. Retain the facts inventory, genuine evidence, approval rules and bilingual comparisons above.
3. Home starts with six scope cards, then full prices beside the photo, partial prices below, two disclosures and paired pricing and quote actions. Separate inclusions from extra fees and distinguish work-area protection from common areas. Keep full versus partial, renovation versus rental handover, named residential examples and gallery link, booking, preparation, work sequence, waste and inspection, and registration, insurance, contract and professional arrangements. Preserve local service areas, eight FAQs, three relevant local service links, quote checklist and one contact section. Review project photography and customer testimonials separately before placement.
4. Check real grids at 1088px, comparisons and partial prices at 896px, centre with 16px minimum margins. Retain independent FAQ, contact and full-width skyline treatments. Aim for 64px desktop and 40px mobile section gaps. Test card wrapping, actual photo and text centres, stacked order, table cells, both pricing accordions, FAQ answers and keyboard access. Use --demolition-policies and --demolition-layout alongside editorial review.
5. Retention record for this phase: 1205 to 1505 English words and 1960 to 2502 Chinese characters by the existing inventory. Existing scope, estimates, limitations and safety details remain. Rental versus renovation moved into a comparison, fees into disclosures and project links into named examples. Do not treat the pre-release media review or a production SEO result as complete.

### Phase 15D-14A-9 — Home Demolition
- Keep both Home Demolition routes focused on residential renovation and handover. Preserve six technical scope cards, all price examples, both genuine project examples and both testimonials. Label estimated working days separately from actual durations. Count nested testimonial paragraphs only once in the copy inventory.
- Keep six sticky localised links after the hero for scope, pricing, projects, process, contractor and insurance, and FAQs. Below 768px keep all six links in one horizontally swipeable row without a dropdown. Verify both swipe directions and keep the active link visible. Test their actual destinations below the sticky header and 44px minimum touch height. Measure from the lower edge of the quotation button or photo, whichever is lower, to the contact heading (40px below 768px, 64px otherwise) in both templates.
- Retain full versus partial occupancy guidance, written waterproofing preservation and finish requirements. Separate permitted night-work charges from construction noise permit hours. Keep agreed records in completion and distinguish statutory certificates. Run both demolition policy and layout audits before sign-off.

### Phase 15D-14A-11 — Section and whole-page layout review

For service pages, record actual content bounds and line breaks for each section in both languages, then check the full journey from the hero to prices, supporting evidence, quote and contact. Compare a fresh mobile load and desktop resizing across breakpoints. Check images before and after decoding and follow anchor links with the sticky header present. Include visual reading order, photo and text balance, table units, inner padding, CTA label fit, and section transitions. Report any limits separately from automated results.

On Home Demolition keep hero actions stacked below 375px, the six sticky section links, two scope columns below 900px and three above, pricing photo between introduction and full price table below 1024px, and supporting photos before their text below 900px. Booking keeps steps first on phones. Check actual quote image and copy edges at 16px on phones. Preserve intrinsic photo dimensions, three handover topics, four credential icons and both authentic project examples. Run the demolition policy and layout audits.

### Phase 15D-14A-14 — Home Demolition sign-off

On both routes clear the sticky section highlight and mobile current label from Related Services through contact. Verify scrolling back into FAQs restores the correct highlight. Run both demolition audits. Measure actual final lines after fonts load with all pricing and FAQ answers open at 320, 390, 768 and 1440px. Keep short phrases together without balancing whole paragraphs. Preserve the distinction between the registered gas contractor and the installer qualified for that work. For structural removal in private flats retain the owner appointments, plan submission, Buildings Department approval and consent, registered contractor and separate reinforcement quote.

### Phase 15D-14A-15 — Finished-page review

Review every section in order, including shared content, expanded disclosures and the transition to the following section. Ask what decision it supports, what is repeated elsewhere, whether evidence or a link is missing and whether spacing, grouping and imagery make the action clear. Preserve unique policy details. Review actual rendered edges, whitespace, image proportions, dividers and heading clearance at the reported width as well as on tablet and mobile.

Do a fresh second pass through both completed pages from a customer's perspective. Follow the route from service scope through pricing, exclusions, project evidence, booking and handover. Challenge earlier design decisions. Address in-scope defects and rerun affected checks. Before recommending release, report SEO, content retention, policy accuracy, photography, section and whole-page design, mobile and tablet usability, automated results and unresolved concerns separately. A passing script does not replace that review.

Home Demolition uses a viewport-wide sticky divider with centred 1088px links, a centred full-price column including the timing qualification, and two 896px project cards with a 340px desktop minimum that can grow with copy. Keep the 45% project photos flush. Follow projects directly with the gallery action. Use three handover icons and keep all four contractor topics in one column beside the photo on desktop.


### Final service-page critique (15D-14A-16)

Review both completed routes from hero to footer, including expanded answers. For each section identify the customer decision, misplaced or repeated facts, heading hierarchy, photo relevance and realism, and consistency with its neighbours. Check whether the image actually explains the choice, including artificial seams and crops. Measure the visible text and media together at desktop, tablet and narrow mobile widths. Preserve unique conditions when moving copy and verify the destination in both languages. Before sign-off rank the three weakest sections even if automation passes. Report evidence, action or reason to retain, and any unverified items separately from test results. Keep new photography pending owner review.
Home Demolition compares two illustrated strip-out options. Keep the waste example and separate pricing advice in pricing, and the estate office link in related services.


### Home Demolition photo proportions

On both Home Demolition routes use 3:2 cover crops for all eight side photos (including pricing and quotation), six scope cards at every breakpoint and related services from 768px. Check rendered dimensions within 1px and inspect subject placement before sign-off. Preserve intrinsic file dimensions. Keep the panoramic hero, circular portraits and two equal-height project cards with flush 45% desktop photos independent. Flag unexplained variations by component during future service reviews.


### Mobile reading experience (15D-14A-17)

Before presenting a service page, review both languages independently on phones first. Measure at 320×640, 390×844, the reported width and either side of breakpoints. Subtract sticky controls from available height. Inventory visible sections, screens per section, long paragraphs, card heights, actions, photo order and adjacent images. Flag sections over one usable screen, three substantial paragraphs, repeated long sections and images stranded after final actions. Rank three weak sections and record a fix or a customer reason for retaining each. Review expanded states, touch and keyboard behaviour, heading wraps, real crops and desktop restoration. Never cut policies or assume every long section needs collapsing. Report unverified visual details when screenshots are excluded.

Home Demolition below 768px uses six two-column scope cards with one short sentence each and no disclosure controls, paired short pricing actions, a photo-first 16:9 project carousel, three visible steps with gas requirements expandable, the first contractor topic open and three 35% flush related thumbnails. Keep preparation and handover readable without taps. At 768px restore full card copy and contractor topics. Below 1024px keep pricing photo after the introduction and before tables. Run both demolition audits and review MOBILE REVIEW output even on success.

For each mobile scope card, summarise its own desktop description in one sentence. Explain what the service covers and retain relevant precautions or assessment conditions. Avoid generic instructions and calls to action. Compare each language against the full copy. Aim for two or three lines on typical phones, allowing extra lines on narrow screens to preserve meaning and type size. Check actual wrapping and clipping, and retain the full copy and links from 768px on Home Demolition.


Home Demolition project cards below 768px show one genuine project at a time with native horizontal snapping, manual previous/next arrows, a localised accessible name and a position indicator. Keep the area and duration together with approximate qualifiers, retain work and handover in one description, and use 16px padding. Test both swipe directions, keyboard, arrows, counter, overflow and gallery access. At 768px and wider restore both stacked cards with labelled facts, separate work and handover headings and flush 45% photos. Check resizing from the second slide. This mobile crop is specific to projects.


### Home Demolition mobile readability (15D-14A-19)

Keep all three tables at least 13px, aiming for 14px at 390px. Inspect individual cells, price ranges, units, Chinese line endings and overflow at 320px and around breakpoints. Keep the six mobile summaries concise and provide one shared expandable checklist for omitted precautions and localised links below the grid. Preserve full desktop and tablet cards. Both comparisons belong to Scope in the sticky menu. Test scrolling forward and backward from pricing through comparisons to projects, and clear the active state after FAQs.

### Residential SEO and competitor selection (15D-14A-20)

Before a demolition audit search both languages for local specialists and check Hung Hing and Ying Ho directly for equivalent service, pricing, project and supporting pages. Document the URLs and any missing equivalents. Compare customer decisions, property types, scope, exclusions, renovation drawings, trade handover, quotation details and evidence. Distinguish coverage from demonstrated search performance. Check exact-page Search Console data, comparable dates and competing site URLs. Separate residential intent from parent, public housing and pricing queries.

Use owner-confirmed capabilities and documented jobs only. Keep the associated registration holder distinct from the contracting party. Do not transfer competitor qualifications, rates, timelines or case details. Preserve the full and partial pricing tables, genuine project evidence and approximate durations. Verify rendered headings, titles, hero wrapping, concise mobile summaries and paired disclosures on both routes. Explain remaining evidence gaps before sign-off.


### Demolition business and policy reference (15D-14A-23)

Apply to the ten demolition route pairs in content/language-pairs.json, including FAQ, prices and projects. This owner-approved reference supersedes older experience and contract wording. Use each fact where relevant, without duplicating every fact on every page.

- A. The family has worked in Hong Kong demolition since 1981 under different business names. The owner has over 40 years of industry experience and participates in enquiries, assessments, quotes, scheduling, supervision, handover and aftercare. The two businesses together completed over 500 demolition projects, supported by invoices according to the owner. Do not date either company to 1981, assign the total to one company or residential jobs alone, or reuse the 20-year team figure. Check historical evidence before publishing. Keep personal details private. Kwun Tong operating office by appointment only. Storage and parking locations stay private.
- B. Dedicated core team plus regular subcontractors. Typical residential crews of 3–5 and commercial crews of 6–10. Never disclose overall staffing. Five vehicles available including subcontracted capacity, with 5.5, 9 and 16 tonne trucks. Owned tools include breakers, rotary hammers, drills, grinders, concrete cutters, industrial vacuums and trolleys. Include standard work-area floor protection, dust suppression, vacuuming and basic sealing as appropriate. Clean carrying routes as needed and at day end under management rules. Assess common-area protection separately. Quote extensive protection, quieter equipment, extensive manual work and deep cleaning separately.
- C. Speedy Move prepares the initial quote and coordinates through one primary contact. An associated company under the same management signs the demolition contract and holds MWC 80/2010 according to the owner. Never name it publicly or attribute its registration to Speedy Move. Check the contractor against the contract, registration and insurance documents. The preliminary quote issuer may differ. On accepted jobs the contractor provides HK$10 million third-party liability and employees’ compensation cover. Both policies and registration documents are available on request before signing or paying a deposit. Team leader on small jobs, designated supervisor on larger ones. Include ordinary management paperwork assistance where permitted, drawings review, marking, scheduling and coordination with renovators. Explain terms without public contract samples.
- D. Residential experience covers private, HOS, public, walk-up, village, luxury, detached, duplex and subdivided homes and rooftop additions. Agree removal depth for flooring, tiles, screed and render, and coordinate waterproofing removal separately from replacement. Mark retained fittings on site, photos or plans. Normally vacate full works. Assess partial occupancy individually for separation, dust, noise and utilities. Agree qualified trade arrangements. Pause affected work for hidden conditions, document and obtain approval before extra charges. Daily photos or reports, joint handover and completion and disposal records for agreed work regardless of size. Statutory documents and professional assessments separate. Exclude asbestos removal. Workmanship cover only if contracted, up to one year.
- E. Free assessments even on small jobs. Written quotes usually within one working day of assessment, complex work may take longer. Itemise as appropriate and offer reasonable alternatives free. Price fixed for agreed scope and disclosed conditions. Obtain approval for changes including access, hidden layers, new requirements and extra items. Management deposits and external fees separate unless specified. Quote states validity. Contract sets deposit, progress payments where applicable and balance arrangements after inspection. Do not invent percentages, expiry periods or single-room rates. Recommend contacting 1–2 weeks ahead subject to approvals and availability. Do not guarantee combined discounts.
- F. Preserve genuine approximate project figures for Whampoa Garden (550 sq ft, four working days), Shun On Building (450, four) and Ma On Shan (650, five). Check records before specifying challenges or historical prices. Verify feedback, permissions, headshots and star ratings before release. Never use illustrative images as evidence. Keep invoices and sensitive documents private. The transport award is not a demolition award.
- G. English, Cantonese and Mandarin support. Coordinate overseas enquiries via agreed access, authorised representatives and remote updates. One contact can coordinate moving out, disposal, storage, demolition, trade handover, return, suitable reassembly and packaging removal. Identify service providers and costs separately. Explain protection, timing, additions and exclusions where customers decide.

Before edits compare both languages, current GSC queries and equivalent Hung Hing and Ying Ho pages. Check retention and attribution across visible copy, metadata and structured data. Run npm run check:consistency with -- --demolition-policies, -- --demolition-layout and -- --demolition-parent on localhost. Check the protected 14-category markup against existing fingerprints. Review mobile length flags separately. Record unverified claims before release. Never deploy without explicit approval.

### Home Demolition residential coverage (15D-14A-24)

On both Home Demolition routes keep the six section links, six mobile scope summaries and checklist, full and partial price tables, quote conditions and residential comparisons. In the opening facts distinguish family history since 1981, 500+ projects across two demolition businesses and HK$10 million third-party liability. Keep owner experience and typical residential crew size separate in the contractor section. Check numeric wrapping and label alignment at 320px as well as tablet and desktop. Retain the evidence review before release.

Keep the three genuine projects in order (Whampoa Garden, Shun On Building, Ma On Shan). Preserve their individual photos, approximate areas and working days. Check all three stacked cards on desktop and forward, backward and wraparound navigation on mobile. Do not infer project-specific challenges from general policies.

Preserve the conditional 1–2 week advance enquiry guidance, management assistance, removal depth, dust control, joint walkthrough and approval of scope changes. Keep moving and storage beside the contractor section with localised residential moving and furniture disposal links, itemised services and identified providers. Include overseas access, language and daily update arrangements in the FAQ. Recheck both policy and layout audits after edits. Keep the 14 protected categories unchanged.


### Demolition parent navigation and order (15D-14A-24C)

On /demolition-and-restoration/ and /zh/清拆服務/ use the service selector first. This is an exception to process-first layouts. Keep hero, sticky section navigation, attributed credibility summary, eight services, pricing, process, comparison, moving and storage, projects, contractor and insurance, customer reviews, venues, service areas, FAQs, quotation, contact and footer in that reading order. Keep the approved category layouts unchanged.

Check both rendered languages after layout transforms. The summary distinguishes family history since 1981, 500+ projects across both businesses and HK$10 million third-party liability. Check wrapping and label baselines at 320px. Keep 24px from navigation to facts and facts to the services heading. Preserve normal gaps thereafter. Test all seven section anchors, both scroll directions, keyboard focus, unobstructed headings with the site header shown and hidden, and the active link staying in view on the swipeable mobile row. No dropdown or duplicate quotation link. Clear the highlight at the quotation. Preserve the selected service across section jumps. Verify all eight panels and localised destinations. Run the parent, policy and layout checks without screenshots.


### Main Demolition mobile layout (15D-14A-24D)

Below 768px on both Demolition parents show one concise localised summary per service with the original action, a flush 16:9 photo and stable panel height. Keep all eight choices and service-specific safety limits. Check selected panels individually. Both pricing and comparison tables use at least 13px text, 14px at 390px, with intact prices, units and meaningful line endings at 320px.

Keep all three authentic project photos, locations, areas, approximate durations and local service links. Use a swipeable, photo-first 16:9 project carousel on phones with compact work summaries, position feedback, keyboard arrows and 44px controls. Check forward and reverse wraparound, each slide position, the track bounds and document overflow independently. Contractor topics start with the first topic open and allow at most one open answer. Expanded questions and chevrons use the deep orange link colour. Test all five controls, focus, icon alignment, content and restoration when resizing. Without scripts keep policy text readable.

From 768px restore full service copy, three vertically stacked projects with flush 45% side photos and full project requirements and completed work, and all five contractor topics. Recheck the sticky menu, section gaps, quote and shared carousel behaviour on Home Demolition. Run the parent, layout and policy checks on localhost without screenshots. Keep the approved catalogue layout unchanged.

### Main Demolition coordination (15D-14A-24E)

On both parent routes insert moving and storage between the comparison and projects. Use two brief paragraphs with bold opening phrases and localised home and office links. Preserve the approved category layout for each route. Keep the six original customer questions and the four on booking, management paperwork, changes to the quote and overseas coordination. Keep FAQ schema in sync. Check localised moving links, designer coordination, approvals and conditional costs. Run demolition-parent, demolition-layout and demolition-policies on localhost.

### Main Demolition scope (15D-14A-24H)

On both main Demolition pages keep the eight compact tab labels and descriptive panel headings. Place the centred 896px reinstatement guide before the six-row comparison in the same section. Do not restore the repeated office example. Keep Hong Kong in the SEO title and H1. The hero covers strip-outs, rental reinstatement and waste removal. Preserve the independent service and combined options, separate pricing against the landlord checklist, specialist trades and optional inspection by arrangement. Preserve service-specific conditions, including both home asbestos notices, gas disconnection and hazardous waste exclusions. Run demolition-parent, demolition-layout and demolition-policies on localhost without screenshots. Keep the approved catalogue layout unchanged.

### Main Demolition pricing (15D-14A-24I)

On both parent pages follow the photo and main table with three partial-work examples, reinstatement guidance, two disclosures and paired actions at the same 1,088px maximum. Preserve the seven rates and durations, commercial daytime goods lift assumption, coverage for strip-out and clearance, no fixed minimum and separate reinstatement pricing. Keep the kitchen plus bathroom from HK$12,000, partial two bedrooms and living room from HK$14,500 and wood flooring with underlay HK$800–1,400 per 100 sq ft. Preserve exclusions, work-hour conditions, specialist costs, standard disposal fees, quotation validity and free scope comparisons. Keep the illustrative quotation on the future pricing-guide plan. Run demolition-parent, demolition-layout and demolition-policies without screenshots. Keep the approved catalogue layout unchanged.

### Main Demolition contractor information (15D-14A-24J)

Keep five topics on both parent pages. Below 768px open experience and supervision (the first topic) initially, with at most one expanded at a time. Show all five from 768px and without scripts. Distinguish family history and the combined project total from company founding dates. Attribute registration and the signed contract to the associated company, the initial quote to Speedy Move. Link to the matching language of the Buildings Department register. Preserve pre-deposit document access, subcontracted vehicle capacity, both crew ranges, protection boundaries, the three contract checks, progress updates, records and the conditional guarantee. Run demolition-parent, demolition-layout and demolition-policies. Keep the approved catalogue layout unchanged.

### Main Demolition project evidence (15D-14A-24K)

Keep the three existing project photos, local service and gallery links, six testimonial positions and 24 venue logos on both local parents pending evidence review. Check both languages against the corresponding project gallery. Preserve the three approximate sizes and durations, documented scope, six original gallery quotes and their portrait mappings. Describe sites without implying every organisation commissioned or endorses the work. Verify original feedback, ratings, portrait consent and logo permissions separately before publishing. Project gallery copy and image decoding do not establish permission. Run demolition-parent, demolition-layout and demolition-policies without screenshots. Keep the approved catalogue layout unchanged.

### Main Demolition coordination and enquiries (15D-14A-24L)

On both parents keep moving and storage after the comparison and before projects. Preserve the conditional combined assessment, single contact, availability, service providers and separate costs. Keep office and shop links in the reinstatement guide and disposal links in the furniture FAQ. Check all ten answers against FAQ schema, including remote access, paperwork, payment and handover. Verify all five quote items and the WhatsApp number. Run demolition-parent, demolition-layout and demolition-policies. Keep the approved catalogue layout unchanged.

### Main Demolition reinstatement (15D-14A-24N)

On both parents link directly to reinstatement between process and projects. Keep the contractor introduction full width above a photo-free 2×2 grid from 768px. Keep the parent title, H1 and Service schema aligned on demolition and reinstatement. Preserve the depth and waste example inside pricing. Distinguish a handover brief from documented work. Never infer repairs or acceptance from a strip-out record. Keep the approved catalogue layout unchanged.

### Demolition internal links (15D-14A-24P)

Check the main content of all ten language pairs with --demolition-policies. Keep localised commercial pricing links beside the rates, a visible More FAQs action outside the answers and contextual links to relevant projects. Link restaurant examples to #restaurant-projects in each gallery. Keep the FAQ introduction linked to project evidence. Do not imply a public housing case exists until documented. Verify the actual anchor landing below the header and mobile wrapping. Preserve the approved category layouts.

### Main Demolition moving and storage

On both pages show move-out, storage and return in a centred 896px ordered list. From 768px use three equal columns with 32px deep orange outline icons above the headings. On smaller screens stack three compact rows with icons on the left. Keep both localised moving links, disposal choices, suitable reassembly and packaging removal. Follow with a 768px note covering one contact, availability, conditional combined assessment and itemised providers and costs. Keep the approved category layout for each route protected by default without requiring a reminder. Check category fingerprints on the pages that contain them. The main Demolition pages do not include this grid.

### Public Housing Reinstatement (15D-14B-4A)

Use scripts/public-housing-4a.json as the pre-edit inventory of both original heroes, metadata and ten body sections per language. Preserve the Chinese SEO title and H1, both URLs, language alternates and the distinction between estate repair charges and private quotes. Keep 公屋清拆 and 公屋還原收費及價目表 visible. Both Service names and service types must cover reinstatement and demolition. Use the www.housingauthority.gov.hk host and verify the English and Traditional Chinese repair PDFs and moving-out instructions before release.

Run --demolition-policies and --demolition-layout on localhost without screenshots. Reconcile any inventory differences section by section with approved changes before sign-off. Record retained facts and their new locations instead of replacing the original inventory. Check mobile hero wrapping at 320px and 390px. Protect the HK$980 furniture minimum, per-job partial demolition without a fixed minimum, HK$12,500 full strip-out example and separately quoted repairs.

### Home Demolition residential scope (15D-14A-28)

Keep both languages aligned. Preserve six photo cards with concise mobile summaries, full copy from 768px and the phone precautions. Keep floor removal depth, waterproofing, partition assessment, retained services, fixing damage and rooftop access explicit. Compare full and partial work for second-hand and new flats. Follow with seven compact property entries before the rental handover table. Stack each label above its guidance below 768px and align columns above. Check both localised specialist links, sticky Scope selection, mobile reading order, hero pricing hover in brand yellow and visible keyboard focus. Measure actual text wrapping at 320, 390, 768 and 1440px. Preserve the approved project evidence and pricing.

### Home Demolition pricing and project evidence (15D-14A-29)

Keep the six bilingual guide examples and their scope, units and durations together. Individual jobs have no fixed demolition minimum. Link the short duration note to the project heading. Use two pricing disclosures with dark orange hover, focus and open states. State the included records briefly and retain detailed handover terms. Distinguish the illustrative 500 sq ft comparison from completed work. Preserve the fixed scope, change approval, access, specialist exclusions and separate permit and surcharge hours. Test both expanded panels for wrapping and both actions for mobile fit. Verify Whampoa Garden, Shun On Building and Ma On Shan against their original gallery images and approximate figures. Keep three stacked cards from 768px and a single manual swipe row below. Never infer historical prices or site challenges.

### Home Demolition booking to handover (15D-14A-30)

Keep four booking steps and a working quotation checklist jump. Distinguish suggested booking lead time from the usual written quote turnaround and retain small-job and complex-job conditions. Follow with three preparation topics, three numbered work stages and three handover checks in both languages. Preserve the trade disclosure, daily updates, joint inspection, records for every agreed job and separate surface preparation. Centre the approved photos against their text on desktop. Below 800px keep the booking photo after the checklist link. Below 900px show the preparation, work and handover photos before their text. Measure both collapsed and expanded utility notes, heading wraps, sticky navigation clearance and transitions into handover and contractor information.

### Home Demolition contractor and renovation support (15D-14A-31)

Keep Speedy Move’s quotation and coordination role distinct from the registered company signing the contract. Preserve crew size, supervision, insurance documentation, deposit and payment checks. Retain specialist assessment and submission conditions. Match all eleven visible FAQ questions and answers to FAQPage data, including damage reporting and the contract-dependent guarantee of up to one year.

### Home Demolition evidence and mobile reading (15D-14A-33)

Keep the localised Buildings Department register link beside the registration holder. Check the legal name against owner records before adding it. Compare verified durations beside the three project cards and keep the pricing note to scope, access and the project link. Never infer constraints, endorsements or consent from photos or repeated site copy.

### Public Housing Reinstatement (15D-14B-8)

Keep both Public Housing URLs, H1s and local links aligned. Lead with private job-based prices, then official repair charges, services, requirements, process, scope and handover. The original handover step, utilities, deposit warning and official link now belong together after scope. Keep contractor, areas, FAQs and quote. Use public-housing-8.json for revised sections and 4A for unchanged copy. Keep both project drafts unpublished and omit unverified testimonials. Run --demolition-layout and --demolition-policies without screenshots.

### Project-wide historical inventories (15D-14B-8A)

- Before any baseline, inventory or expectation change run node scripts/check-consistency.cjs --backup-inventories. It verifies protected files and creates a unique byte-checked external backup. Stop on failure. Normal checks including --inventories are read-only.
- Treat approved snapshots and existing SHA-256 entries in scripts/inventory-lock.json as immutable. Never refresh hashes to pass. Restore damage from the committed original or an independently verified backup. Record any uncertain recovery explicitly.
- For every service and language map retained, moved, revised and removed facts to destinations and approvals. Create separate phase files using exclusive creation. Compare with independent prior records before adding new lock entries and -text rules in .gitattributes. Track snapshots and lock together in a scoped local commit. Never stage unrelated changes or publish without approval.
- Public Housing 4A preserves both original heroes and metadata plus ten sections per language. Phase 8 retains process, services, areas, FAQs and quotation from 4A. Its own file covers pricing, official charges, requirements, scope, handover and contractor. Handover carries the previous final step, utility closure, deposit warning and official guidance. Verify current expectations separately from historical integrity.

### Public Housing Reinstatement (15D-14B-9)

For both Public Housing pages retain the official PDF, wear and tear distinction and door/window glass exception. Keep the five original comparison rows, including repair responsibility and extra fees. Replace the former three removal instructions with eight estate-confirmed fixture checks. Move sorting and clearance to the pre-return stage. Keep applications and conditional attendance before work, then inspection and repairs, then the individual deadline, rent or licence fees, documents, utilities, autopay, acceptance and deposit deductions. Never guarantee acceptance or use a universal deadline. Preserve the 4A and 8 records. Check phase 9 topics against public-housing-9.json and run --demolition-policies and --demolition-layout.

### Sitewide accordion feedback

Use the Locations treatment on both languages for all content accordions, including categories, FAQ, pricing, service guidance and mobile contractor buttons. Keep category content, images, grouping and expansion behaviour intact. Exclude review continuations and navigation controls. Run npm run check:consistency -- --accordions on localhost without screenshots after shared interaction changes.

### Public Housing Reinstatement (15D-14B-10)

Phase 10 supersedes the service choices and four-step process from 4A and the scope section from phase 8. Retain all three localised service links, nine existing card photos and the process photo. Keep preliminary photo assessment without the checklist, contact by permission, free visits when needed, written scope, cost and schedule, approval before work, joint inspection, completion and disposal records and the quote jump. Keep six categories with full descriptions and phone summaries. Preserve repairs, qualified trades, separate quotes, access, safety, availability, matching limits, specialist assessments and asbestos exclusions on phones too. Use public-housing-10.json alongside earlier inventories and run --demolition-policies and --demolition-layout.

### Public Housing Reinstatement (15D-14B-11)

Keep the three moving stages and localised moving, furniture and junk links. Retain one contact, conditional scheduling and storage and separate providers and fees. Phase 11 supersedes the phase 8 contractor check and 4A areas, FAQ and quote checks. Preserve registration attribution and privacy, insurance and pre-deposit documents, separate statutory arrangements, all seven original FAQ topics plus five inspection, follow-up, replacement, representative and moving questions. Match all twelve answers to schema. Keep three related cards, five quote items with redaction guidance, WhatsApp and shared map/contact. Preserve earlier inventories and run --demolition-policies, --demolition-layout and --accordions.

### Moving accordion colours and action links

Check all five Moving pairs with --moving and --accordions on localhost. The 28 pricing summaries and chevrons start in ink, turn deep orange on sand during pointer hover and remain deep orange without sand when open. Use one trailing arrow for standalone text actions. Preserve inline, table and button labels. Keep the disposal and donation actions distinct and keep the piano disposal link separate from piano moving enquiries.

### Demolition credibility highlights

On the main Demolition, Home Demolition and Public Housing Reinstatement pairs use demolitionFacts in lib/demolition-layout.ts once after the sticky menu, 24px from both the menu and first section heading. Keep three centred columns with orange values and dark captions. Attribute 1981 to family experience, 500+ projects to both companies and HK$10 million to third-party liability cover. Reuse this renderer for future equivalent highlights. Run npm run check:consistency -- --demolition-facts to compare both languages on mobile, tablet and desktop.

### Public Housing Reinstatement (15D-14B-12)

This supersedes the pricing-first order in phase 8. After the sticky menu and shared highlights show services, requirements, private pricing, official charges, process, scope and handover. Keep moving, contractor, areas, FAQs, related services, quote and contact in sequence. Match the seven menu targets to reading order and retain the hero pricing shortcut. Check both languages with --demolition-layout and --demolition-policies. Preserve historical inventories and leave draft projects unpublished.

### Public Housing Reinstatement (15D-14B-20 and 21)

Supersede the seven-link menu with nine destinations including illustrative examples and contractor. Preserve the scenarios as illustrative only. Check active labels, horizontal reveal and heading clearance. Keep hero actions on single lines, eight icon-led fixture checks in two columns from 390px and one below, pricing at 1088px and official guidance at 896px maximum. Retain all five comparison rows, the official schedule and the distinction from private quotes.

Keep the three numbered handover stages and ten checklist items, deposit warning and official link. Include statutory arrangements in the fourth contractor topic as regular text. Preserve named professionals and separate fees. Check short moving links, FAQ line endings and all twelve answers against schema in both languages. Verify --demolition-layout, --demolition-policies and --accordions without screenshots. Never rewrite historical inventories to match new wording.

### Public Housing Reinstatement (15D-14B-23)

Use the approved housing-shelves, housing-rubble and housing-patching photos for scope cards 1, 3 and 6. Pair housing-full and housing-partial with the corresponding illustrative scenarios. Keep the bilingual AI illustration disclosure visible above both cards. Never use these as completed-project evidence. From 768px match Home with centred horizontal cards up to 896px wide, 55% text left and 45% full-height photo right, stacked 24px apart. Below 768px use 16:9 example photos and test both carousel directions. Preserve all scope and handover details on phones.

### Public Housing mobile checklist

At 390–767px use four rows of two equal columns with a 12px gap. Place each icon beside its heading and let the full description span the column below. Keep the single-column layout below 390px and existing tablet and desktop spacing from 768px. Verify both languages at 389, 390, 391, 426, 767 and 768px with --demolition-layout. Check all eight descriptions, icon clearance and overflow.

### Public Housing pricing and mobile scope (15D-14B-25)

On both Public Housing and Demolition pricing pairs, HK$12,500 is the starting price for the agreed full strip-out of a 300 sq ft public housing flat. Quote additional reinstatement and repairs separately against the estate office checklist. Keep the HK$980 furniture-only minimum distinct from partial demolition. Preserve the original phase 8 inventory.

In both mobile scope grids retain specified fitting restoration and fixing holes, agreed pipe capping, protection of wiring and pipes, and wall and ceiling patching. Verify the visible summaries at 320px and 390px without clipping or reducing type. Run --demolition-policies and --demolition-layout on localhost.


### Shop demolition and reinstatement (15D-14C-4 through 8)

- Pair /shop-demolition/ and /zh/商舖清拆/. Keep the hero actions, eight swipeable section links and the shared three credibility highlights above retail scope. Show six photographic cards, with two columns and meaningful summaries on phones. Pricing comes second. Follow with lease comparison, eight property types, two projects, process, preparation, specialist work, handover, relocation, contractor, service areas, FAQs, related services, quote and contact.
- Match the Home Demolition project deck, property dividers and related cards. Use the main Demolition contractor introduction and four topics, with one open at a time on phones. Check nav landing after scrolling settles, mobile project controls in both directions, 14px minimum table copy, readable units, pricing photo edges, link contrast, keyboard focus and stacked quote order. Measure the page at 320, 390, 767, 768, 1023, 1024 and 1440px in both languages without screenshots.
- Use existing Hennessy Road and Pacific Place retail records only. Keep estimates distinct from project outcomes. Reserve the Tseung Kwan O restaurant for Restaurant Demolition. Never invent reviews or project evidence. Submit new photos for approval before use.

- Preserve scripts/shop-pre-14c4-12002.json and scripts/shop-pre-14c4-9138.json. Retain all 16 topics across the page, including eight visible FAQs with matching schema. Keep specialist responsibilities, separate reinstatement charges, access assumptions, statutory exclusions, insurance attribution, written changes, completion records and no guarantee of landlord acceptance or deposit return.
- Only ground-floor shop strip-outs use HK$40–50 per sq ft. Assess mall, upstairs, partial and concession work individually. No published minimum or individual item rates. Check all pricing headers and row associations including the 300/500/800/1,000 sq ft calculations and the duration bands. Keep other sectors on the price guide. Run npm run check:consistency -- --demolition-policies and --demolition-layout before sign-off.

### Shop Demolition responsive review (15D-14C-10A–10C)

- On both Shop pages keep the conditional ground-floor rate before the pricing image. Stack the first table ahead of the photo below 1024px. Keep estimate and duration tables side by side from 768px, with all assumptions and exclusions. Check units and actual first-price distance.
- Below 768px show six two-column summaries, with supporting details in pricing, moving, the management FAQ and specialist work. From 768px show full descriptions. Keep preparation guidance and the final WhatsApp action above their stacked photos. Cap stacked process photography at 35rem. Preserve the three labelled utility responsibilities and eight FAQs in one list with matching schema.
- Run both demolition policy and layout audits. Include 899/900px and 1023/1024px. Preserve historical inventories, original projects, photographs and Mr. Wong’s testimonial.
- For future service reviews flag price delays, long tablet card grids, back-to-back stacked images and excessive closed FAQ height. Check the surrounding content before applying page-specific limits elsewhere.

### Preserve existing customer reviews sitewide

Keep the original review wording, attribution, star rating and matching headshot together across both languages and every breakpoint. Check visible stars and decoded portraits against the original before sign-off. Never drop or replace them during redesigns without explicit owner approval. Do not invent missing ratings or portraits. On Shop Demolition preserve Mr. Wong / 王經理 with review-wong.webp and the existing five stars.

### Shop Demolition (15D-14C-12A through 12D)

- Keep both Shop routes focused on retail strip-outs and lease handover. Preserve the Hong Kong H1, localised metadata, links to restaurant and office services in related services, and the Home → Demolition → Shop breadcrumb data. Keep all eight FAQs aligned with the visible answers.
- Place the three written lease outcomes together above the existing comparison. Retain the ground-floor price conditions and the Pacific Place night work example beside timing. Preserve mall approvals, access, repair scope, original photos, deposit discretion and sign frame and fixing details. Do not extend ground-floor rates to mall jobs.
- Run --demolition-policies and --demolition-layout on localhost. Keep the historical inventories unchanged. Compare the approved gallery photos, testimonial, table rows and local links before sign-off.

### Shop Demolition detail retention and Home comparison (15D-14C-14)

- Compare both languages with the original service inventory at item level. Check named materials, tasks, exclusions and conditions individually even when the broad topic survives. Preserve plasterboard, timber framing, protection of retained services and quoted concrete repairs in the full ceiling description. Keep thick slab and concrete removal, deep grease cleaning and large signs at height conditional on assessment and prior approval in the extra cost disclosure.
- Compare corresponding Shop and Home sections at phone, tablet and desktop sizes. Record differences in outline icons, heading hierarchy, disclosure height, photo side, stacked action order and summary breakpoints. Separate intentional service differences from unintended drift before changing shared styles.
- Preserve the bilingual historical inventories. Run --demolition-policies and --demolition-layout on localhost and check both expanded answers at narrow widths.

### Shop and Home Demolition alignment (15D-14C-15)

- Introduce eligible shops above the cards. Never duplicate the six descriptions in a full-scope accordion. Match Home’s summary breakpoint (768px), column switch (900px) and standard FAQ padding. Keep eight FAQs and preserve the other answers in context. Keep price and quote actions ahead of stacked photos where approved.
- Match Home preparation and handover headings with three 24px outline icons each. Keep all five Shop contractor topics and the corresponding main Demolition icons. From 900px position process, preparation and handover photos right, left, right. Preserve mobile text-first preparation and quotation order.
- Run both demolition policy and layout checks and compare both languages with Home at 767/768 and 899/900. Check redistributed mobile notes for all six categories including ceiling repairs.

### Shop Demolition whole-page review (15D-14C-16)

- Read both pages in sequence when a component changes. Flag isolated accordions, consecutive table-like sections, mismatched icon treatment, uneven columns and FAQs repeating existing copy. Track the destination of every moved fact independently of the former component count.
- Use a short retail introduction above the six cards, with no scope accordion. Put permissions in the quote, clearance-only work with moving, the parent service link in the lease introduction and specialist destinations in related services. Keep eight property types in two icon columns from 390px and one below. Use a divided 2×2 specialist grid with four independent headings, switching to single-open rows below 768px.
- Keep eight plain FAQ rows without group headings. Preserve timing and waste terms by pricing, mall access and protection by preparation, registration and insurance by contractor, moving coordination by relocation and specialist requirements in scope and extra charges. Match FAQ structured data to the eight displayed questions and answers.
- Run both demolition audits locally. Preserve historical inventories and the original project and review evidence.

### Mobile service density and Shop Demolition (15D-14C-17)

- For every service page compare the best equivalent component across service families. Evaluate two columns for six or more short repeated items. Review paragraphs beyond four rendered lines and information sections longer than one viewport. Recheck sections receiving moved details and identify the three weakest areas before sign-off. Treat these as review prompts and preserve necessary qualifications.
- Both Shop pages follow the Public Housing checklist from 390px. Use one column below 390px, two above, and full-width descriptions below icon labels at 390–767px. Keep summaries and three compact preparation paragraphs below 768px, full descriptions from 768px. Preserve scope details in the relevant pricing and specialist disclosures, moving guidance and management FAQ.
- Run the demolition policy and layout checks, review mobile density reports and verify both sides of 390px and 768px without screenshots.

### Demolition mobile accordion defaults
On both languages of main, Home, Public Housing and Shop Demolition, open the first item of each contractor and specialist information group independently below 768px. Keep other items closed. Allow closing the active item and opening another without affecting neighbouring groups. Pricing and FAQs start closed. At 768px and above show all information topics without toggles. Verify fresh mobile entry, keyboard switching, actual answer visibility and resizing across 767/768px. Run demolition-layout and demolition-parent without screenshots.

### Shop Demolition mobile pricing and handover (15D-14C-19)
On both Shop routes keep the rate assumptions, three tables, pricing photo and all exclusions visible. Below 768px separate the first table from its introduction and allow 16–24px from photo to estimate heading. Measure rendered gaps to catch stacked margins. Retain written lease exceptions, payment responsibility, all three lease options and five comparisons. Keep three visible handover steps covering joint checks, daily updates, records, separately quoted professional work, written follow-up and the landlord’s acceptance and deposit decision. Compare mobile section heights without cutting conditions to reach a target. Run demolition-layout and demolition-policies locally without screenshots.

### Office Demolition (15D-14D-4 through 8)
Pair /office-demolition/ and /zh/辦公室清拆/. Keep scripts/office-pre-14d4-12004.json and scripts/office-pre-14d4-9376.json immutable. Follow Shop for hero, eight sticky links, credibility, six scope cards (summaries below 768px, three columns from 900px), pricing second, lease comparison, eight property types (two columns from 390px), three projects, four steps, preparation, specialist work, handover, relocation, contractor, testimonial, service areas, seven FAQs, related cards, quote and contact.
- Keep HK$30–40 per sq ft for standard daytime strip-outs with suitable access. Preserve the 500/1,000/2,000/3,000 sq ft calculations, 1–3/3–5/5–7 working days below 500/500–999/1,000 sq ft, separate larger programmes, 20% permitted 10 pm–7 am surcharge and one to two months of planning. Quote individual items by job. Separate reinstatement, levelling, specialist work and professional documents. No fixed-item prices, data destruction offer, automatic acceptance or deposit refund.
- Preserve the eleven original FAQ subjects throughout the page, including IT responsibility, insurance documents, approvals, waste, phased work, timing and written changes. Keep customer-authorised disposal, separate service providers and charges, contract attribution and privacy. Match FAQ schema, breadcrumb and localised links.
- Preserve the Central, New World Tower and K83 gallery facts, images and durations (15,000/12, 5,000/8 and 3,500/6). Keep Miss Cheung’s original review, five stars and portrait. No replacement images without owner review. Check all three slides both directions. Check mobile first-open independently for four specialist and five contractor topics. Run demolition-layout and demolition-policies locally without screenshots, including 389/390, 767/768, 899/900 and 1023/1024. Check actual text lines, image order, 14px minimum table copy, quote actions and section density in both languages.

### Office Demolition (15D-14D-13A–E)
- Keep both languages aligned. Use a single three-column strip-out estimate table beside the pricing photo, above it on phones. Check every cell at 320px and up for legible 14px minimum text and wrapping. Preserve all four worked estimates, assessment below 500 sq ft, full duration bands, access conditions and four price disclosures. Separate reinstatement costs from the indicative rate in metadata and copy.
- Keep three lease outcomes, the comparison, advance planning, repair responsibility and written acceptance. Confirm WR1 and FS 251 applicability with the relevant contractors. Never promise universal certificates. Retain the three relocation steps, separate providers and costs, seven matching visible and structured FAQs including landlord fittings, original projects and intact review. Check the mobile hero focus and K83 ceiling crop.

### Office Demolition pre-release (15D-14D-15)
- Retain conditional screw-hole filling, wall opening and plaster repairs in the lease comparison. Keep redundant pipe capping and wall or ceiling repairs in the ventilation topic. Agree scope against the handover list before work. Avoid implying these repairs are included in the standard strip-out rate.
- Separate duration from scheduling, daily updates from completion documents and service charges from recycling. Keep the pricing table and assessment bands intact.
- Check rendered line endings at every Office audit width after fonts load, including each expanded price, FAQ and specialist answer. Inspect the 320px handover question and 1440px recycling text. Group only short Chinese endings and preserve visible FAQ and schema parity. Recheck both languages with --demolition-policies and --demolition-layout without screenshots.

## Restaurant demolition and reinstatement (15D-14E-4 to 8)

Pair /restaurant-demolition/ and /zh/餐廳清拆/. Keep both restaurant-pre-14e4 inventories immutable. Follow Office for hero actions, eight sticky destinations, credibility above scope, six 3:2 cards with short mobile summaries, pricing second and the lease comparison. Show eight restaurant types in two columns from 390px. Keep all three gallery cases in order with original photos, areas and days. Test mobile swiping, arrows, and the link to #restaurant-projects. Preserve Mr. Chan’s separate Causeway Bay review verbatim with its stars and portrait.

Keep the four area estimates separate from workdays by restaurant size. Check HK$40–50, 3–5 / 5–7 / 7–10 or longer and separately assessed ducts and grease traps against both main pages and pricing guides. Preserve permissions independently of the night surcharge. Keep the preparation, six specialist topics, handover, relocation and five contractor topics distinct. Below 768px open the first topic per group, test independent switching and preserve access to specialist conditions. Keep eight FAQs, localised service links and five quote inputs. Review any new images with the owner before use.

Run --demolition-policies and --demolition-layout locally. Inspect both sides of 390, 768 and 900px, expanded text endings, price table fit and the transition from pricing to lease requirements. Check photo relevance and repeated assets separately from loading and dimensions.

## Bilingual Demolition project cards

This supersedes earlier two-paragraph and phone-only project summaries. Use the same five fields on the main, Home, Shop, Office, Restaurant and gallery cards. Pair approximate floor area and working days, then show the requirement, work carried out and documented handover arrangements. If the record establishes only site arrangements or floor finish, label that fact precisely. Keep estimates separate from completed work. Preserve the Public Housing illustrations, their AI disclosure and estimated durations as a separate comparison. Never infer an outcome, price, approval or testimonial from an image or similar job.

Check each project against both gallery records before editing. Preserve the location, original image, language-specific link and scope. Keep repeated facts identical across routes, including mobile. Use visible inline labels, compact facts and image-first mobile ordering. Preserve horizontal desktop cards on Public Housing, manual service carousels on phones and the gallery's browsable category groups. Never add cases to pages without relevant evidence.

Run --demolition-policies, --demolition-layout and --demolition-parent locally. Inspect all card-bearing routes including both galleries at 320, 390, 767, 768 and 1440px. Check long labels, actual line endings, image and text edges, control states, slide heights and the next section. Keep original review text, portraits and stars unchanged.

## Phase 15D-14E-13A — shared Demolition project cards

Supersedes earlier card spacing and metadata layouts on both languages of main, Home, Public Housing, Shop, Office, Restaurant and the project gallery. Reuse the shared .demo-case and .case-facts styles. From 768px centre cards up to 896px with 55% copy left and a flush 45% photo right, 20px padding and 14px gaps. Keep orange labels beside dark values between thin rules. When English copy has under 437px available, align labels above values in two columns. Below 768px use photo-first 16:9, 16px padding, 10px gaps, accessible labels and side-by-side values. Preserve service carousels, grouped gallery, all verified fields, qualifiers, photos, links and the separate AI illustration disclosure. Run --demolition-layout and compare actual title, facts, body and photo bounds across all seven pairs including long English examples at 900px. Reject clipped or crowded facts even when the page fits.

## Phase 15D-14E-13B–13E — Restaurant Demolition

On both Restaurant routes show strip-out cost drivers in scope and separate reinstatement, specialist work and restricted access charges directly below the estimate table. Keep equipment ownership and written consent beside lease requirements. Put the one-to-two-month lead time, earlier planning for large or complex work, repairs and reinspection in management preparation. Preserve all six specialist topics with desktop row dividers and independent mobile accordion groups. Use seven matching visible FAQs and schema entries. Superseding earlier order instructions, show the unchanged Tsim Sha Tsui, Quarry Bay and Tseung Kwan O records in that order on these two routes only. Preserve all photos and Mr Chan’s exact review, portrait and five stars. Check both languages at mobile, tablet and desktop sizes with --demolition-layout and --demolition-policies.

## Phase 15D-14E-15 — Restaurant mobile content retention

Pair /restaurant-demolition/ with its Traditional Chinese route. Keep the scope introduction brief, including change of use and separate design and fit-out. Keep cost drivers beside duration. Below 768px supplement the six summaries inside the existing quote-inclusions disclosure with ceiling, flooring, frontage, sign access, pedestrian protection and steel recycling details. Desktop retains the full cards. Preserve temporary wiring and extension lead removal in the electrical topic. Keep all three management topics visible from 768px. Below that width open the first by default, allow at most one at a time, and keep specialist and contractor groups independent. Check each panel with keyboard and pointer, resize across 767/768px, and measure rendered content and photo balance in both languages. Run --demolition-policies and --demolition-layout. Keep project records, original testimonial, photos, seven FAQs and pricing terms intact.

## Five-point Demolition contractor sections

For both languages of main Demolition, Shop, Office and Restaurant and any future five-topic contractor group, use the shared layout from 768px. Centre the 32px deep orange hard hat above the first heading, centre the introduction itself and its text at a maximum of 768px, then add a full-width 1px line using --line. Keep the four remaining topics left aligned in two equal columns and two rows. Preserve all copy, credentials, links and the existing section width. Below 768px retain five independent-of-other-groups accordion controls, first open initially and at most one open. Leave four-topic layouts unchanged. Run --demolition-layout and --demolition-parent on localhost. Measure actual icon, heading, paragraph and grid bounds in both languages, including 767px and 768px. Centred text alone can leave the paragraph off centre.

## Main Demolition mobile project height

On both main Demolition routes only, cards in the parent-projects track have an additional service link. Below 768px use 6px gaps, 12px top, 16px side and 4px bottom padding, and 4px above and below the facts inside the rules. Keep the full 44px link target, 16:9 photo, existing type sizes, all five project fields, approximate qualifiers and equal slide heights. Other mobile project cards keep the shared 10px gaps and 16px padding. Check the rendered 500px maximum at 320–430px including intermediate wrapping thresholds. Do not crop text or cap the card height with CSS. Check the 431px and 767/768px transitions, both navigation directions and localised links. Run --demolition-parent and --demolition-layout together before sign-off.

### Unauthorised building works removal (15D-14F-4 to 8)

Keep /unauthorized-structure-demolition/ paired with /zh/清拆僭建物/. Preserve the locked pre-14F4 originals. Check both rendered titles, H1, localised Service, breadcrumb and eight FAQ answers. Place shared credibility above six scope cards with two mobile columns. Keep the eight swipeable jumps including illustrative examples in reading order, the legacy #pricing target and #removal-order and #rooftop bookmarks. Keep the order actions distinct from the four notice types. Retain the five-step site process, centred contractor introduction and four checks, mobile first-open group and five quote items.
Keep illustrative footprint calculations separate from project evidence. Show no fixed minimum, assessment-only items, surcharge versus permitted hours, specialist fees, asbestos exclusion and departmental confirmation. Recheck the village reporting notice before 31 March 2027 and on any release. Require owner review for new photos and evidence before adding projects or reviews. Run --demolition-policies and --demolition-layout on localhost without screenshots. Inspect the 320px price columns, 767/768px transition, tablet and desktop, expanded answers, photo balance and paired links.

### UBW refinements (15D-14F-14A–E)

Keep identification and communal authorisation under scope. Preserve the four notice rows, four duration bands and site assessment for 500 sq ft residential work. Explain village access costs and retain the direct reporting scheme link, 2012 obligations and expiry review. Check the two external work icons, four professional topics (first open independently on mobile), three handover steps and Land Registry explanation without guaranteeing discharge. Keep the eight FAQ answers aligned with schema and the follow-up link visible outside all answers. Check three localised service cards, free quote versus specialist fees and five requested items. Measure tables at 320px and above without reducing type below 14px. Preserve the two illustrative cards, all approved photographs and original inventories.

### UBW mobile polish (15D-14F-16)

Keep both pricing tables, four cost disclosures and both actions visible with no smaller type. Compare section heights at 320, 390 and 430px and inspect line endings in both languages. Keep the village checklist visible. Below 768px collapse only the separate reporting panel on entry, independent of professional and contractor groups. Check keyboard opening, the official link, 2012 obligations, dates and desktop visibility after resizing. Keep the examples explicitly illustrative in both headings.

### Independent whole-page review for every service pair (15D-14F-17)

After implementation, read both rendered pages again from hero through footer as a customer. At desktop, tablet and mobile widths inspect each section and both neighbouring transitions. Compare actual edges, photo balance, heading scale against content, reading order, wrapping, detached links, table notes, crowded paragraphs, long lists and repeated text-heavy sections. Consider alternatives such as a compact grid or merged heading before sign-off. Preserve every useful condition, localised link, illustration label, review, star and headshot. Check collapsed and expanded states independently.

For routine edits check only affected layouts and their language pairs. Reserve --width-audit for cross-service layout reviews. Investigate REVIEW warnings with rendered measurements and editorial judgement. Record intentional exceptions. A clean audit alone cannot establish design readiness. Report technical, SEO, retention, visual, mobile and outstanding concerns separately. Respect screenshot restrictions.

On UBW pages keep four identification checks and four order steps in two columns from 768px, a labelled notice comparison and separate official link, canopy guidance under rooftop work, the village checklist beside reporting from 960px, the minor works link inside submissions, a distinct discharge explanation and localised service-area action.

### Sitewide deep-orange link hover

In both languages every deep-orange text link and linked card action turns brand yellow (#FBBA25) on pointer hover. Never use black for its hover state. Keep other card wording, backgrounds, keyboard outlines, button and accordion treatments unchanged. No hover underline. Run --link-hover with actual pointer interaction after transitions, including disclosure links and card actions.

### Demolition quotation parity (15D-14F-19)

Compare every service quotation block with its approved bilingual reference, including actual photo presence, load, ratio, position, list structure, CTA alignment and stacking order. Missing required media fails review even if the inventory passes. For UBW use Home Demolition’s #quote-checklist + .rate-band with the approved 3:2 ubw-rooftop-assessment.webp on the left from 900px and above the text below 900px. Keep all five items in one column, privacy guidance, free estimate and visit conditions, separate assessment fee, localised links and WhatsApp action. Verify both sides of the breakpoint without screenshots.

## Phase 15D-AI-3B–3H — Business identity and bilingual footer

- Use one Speedy Move LocalBusiness at https://speedy-move.com/#business and one root WebSite. Preserve the approved bilingual short descriptions. Prioritise furniture disposal, junk removal, demolition coordination and appliance removal. Moving is secondary. Keep the approved catalogue layout intact.
- Speedy Move quotes and coordinates demolition. Keep the contracting company private and distinct. Never assign its licence, insurance, family founding date or combined projects to Speedy Move. No walk-in claims, invented hours, unsupported offers, ratings or item prices. Use verified business hours only.
- Keep Service on real service routes. Use localised breadcrumbs, appropriate page types and one BlogPosting per article with accurate author, publisher and publication date from the blog inventory. Never derive modification dates from builds. Preserve source articles and review evidence.
- Keep the three approved profiles in lib/site.ts shared by sameAs and the contact column of both footers. Use white 24px icons, 44px targets, yellow hover without underlines, visible focus, reduced motion and localised new-tab labels. Preserve the full address, contact actions and footer links. Keep profile links separate from customer reviews.
- For schema or catalogue changes run npm run check:consistency -- --ai-search on localhost. In that audit inspect all sitemap routes, paired metadata, entity identity, service scope, FAQ text, article dates, media and retired links. Test keyboard and pointer behaviour plus narrow, tablet and desktop footer geometry without screenshots. Review changes before updating any baseline. No automated Google Business Profile edits.

### Phase 15D-AI-3I — Pre-release checks

- On guide cards keep the category, heading and summary colours stable. Hover turns only the action and arrow brand yellow. Check both languages at 390px and 1440px.
- In both household rubbish pricing sections keep the 50% booking deposit, 50% balance after collection and non-refundable deposit on cancellation together. Verify this addition independently and compare all prior content to the unchanged inventory. Keep “and accessories” together on the outdoor furniture card and check the Chinese counterpart at narrow widths.
- Wait for the SiteHeader client effect before mutating image loading attributes in browser checks. Treat hydration mismatches as failures. Never suppress React warnings. Run the full localhost checker and --ai-search without screenshots and verify the protected inventories before release.

## Disposal catalogue and contextual links (15D-AI-4B-15C–15G)

This supersedes older universal grid rules. Keep both homepage catalogues unchanged, including all 14 accordions, icons and 34 destinations per language. After FAQs, show the following paired menus before the guide cards. Use the existing summary, icon and keyboard behaviour and localise destinations through content/language-pairs.json.

- Furniture Disposal has four groups (furniture, mattresses, household clutter and carpets, pianos) and ten distinct links.
- Appliance Removal has four complementary groups (Furniture, Mattresses, Household Junk, Fitness Equipment) with 13 distinct localised links. Keep the ten specialist links in the main appliance cards.
- Junk Removal has six groups (household items, furniture, appliances, renovation waste, fitness equipment, electronics) and 27 distinct links.
- The 32 specialist pairs and both Discovery Bay pages go from FAQs to existing guides, or directly to quotation where no guides existed. No empty wrappers, orphaned headings, replacement link lists or extra quotation blocks. Retain service-specific conditions, photos, reviews, FAQs and quotation actions. Keep the bathtub assessment note with its quotation.
- Avoid parent self-links and repeated destinations in the selected menus. Keep contextual links to trampolines from garden clearance and outdoor furniture, tyres from bicycle and junk removal, pool tables from exercise equipment, scrap metal and junk removal from renovation waste, and junk and appliance removal from Discovery Bay.
- For routine category edits test affected routes and language pairs on localhost. For a catalogue-wide change or requested full audit run --categories and --preservation. Check the active catalogue, all 68 catalogue destinations with at least three distinct main-content referring pages each, and all 74 affected layouts at 320, 390, 768 and 1440px. Inspect open and closed panels, focus, FAQ-to-guide or FAQ-to-quote spacing and bilingual content retention. Keep original inventory locks intact. Only record reviewed category-related differences in scripts/disposal-category-changes.json.

### Moving controls and Chinese guide wrapping (15D-AI-4C-4)

On all five Moving pairs, verify the 28 pricing labels and chevrons after transitions settle. Closed controls use ink, fine-pointer hover uses deep orange on sand, and expanded controls off hover use deep orange without sand. Keep keyboard focus visible. Ordinary deep orange links and their arrows turn brand yellow without underlining. Both main Moving pages keep separate localised furniture disposal, donation transport and piano disposal actions with one trailing arrow each. Keep piano moving enquiries distinct.

Keep 適合重用。 and 的安排。 together in the two Chinese homepage guide excerpts. Check rendered line endings including 375, 390, 768, 799, 800 and 820px. Report a short ending once per route, width and excerpt. Preserve other warnings.

Run affected-page UI checks locally. The release origin audit must repeat these checks on the unpromoted candidate before promotion and on production afterwards. Compare the isolated source with the approved local sections. Carry over missing approved markup and scoped styles without replacing unrelated production CSS or weakening checks. A local pass cannot certify a candidate. Stop promotion on any failure.

### Furniture Disposal pricing and service scope (15D-AI-5C-1A through 1F)

On /furniture-disposal/ and /zh/棄置傢俬/, keep two pricing paragraphs. Explain that the HK$980 minimum applies once per collection even for one item, then give quantity, size, weight, dismantling and access factors. Retain parking and Discovery Bay exceptions and the FAQ distinction between same-day truckloads and separate dates.

Keep the six furniture cards, including sofa beds and coffee tables. Introduce ordinary dismantling as included and assess built-in wardrobes and fixed fittings separately. Introduce homes, offices, shops and restaurants above the three clearance cards. Preserve single-item, multiple-item, storage and full clearance details, evidence, videos, reviews and the five FAQs. Keep commercial collection distinct from donation, free alternatives and standalone dismantling.

Use the paired body sources and the Chinese furniture quote partial. Preserve the approved hero, metadata, links, photos, schema and guide destinations. Run npm run check:consistency against localhost. Check the three headings, two pricing paragraphs and both introductions in the rendered DOM. Verify 20px from each introduction to its card grid below 768px and 24px above or at 768px. Keep 搬運通道 together at 438px. Compare the approved content with the historical inventory before changing any fingerprint.

### Direct headings and single-question FAQs (15D-AI-5C-3)

Use concise descriptive headings and non-FAQ disclosure labels in both languages. Keep established statements such as “How collection works”. Preserve the three original Chinese article H1s for mattress disposal, seven furniture disposal methods and bulky waste locations. Use descriptive labels for their guide cards. Keep homepage pricing headed “Junk Removal Fees” and “清理垃圾收費”, including the furniture pricing guide link. Retain moving services in navigation and cards.

Homepage heroes use a prominent white slogan paragraph, a smaller white service H1 and one WhatsApp action in that order. Omit the introductory paragraph. Preserve conditional same-day availability in the process section and the existing photo. Keep article H1s independent.
- English — “We Clear Junk Fast!”, “Same-Day Junk Removal & Furniture Disposal”, “Get a Free Quote”. SEO title “Same-Day Junk Removal & Furniture Disposal HK | Speedy Move”.
- Keep 快手清走 stationary and rotate 垃圾 → 傢俬 → 電器 in a fixed two-character slot every 2.8s. Show 垃圾 for reduced motion.
- Traditional Chinese — “快手清走垃圾！”, “即日清理垃圾及棄置傢俬服務”, “免費報價”. SEO title “清理垃圾及棄置傢俬｜即日上門｜Speedy Move”.
- Keep the photo crop and brand-yellow WhatsApp button. Shade the photo from below on mobile and from the right and below on desktop. At 1024px and above, align both languages to the same right padding without a Chinese inset. Below 1024px centre the slogan, H1 and action. Measure the actual text and button edges around the breakpoint.
- Verify both rendered titles, slogan hierarchy, natural phrase wrapping, button visibility and the direct WhatsApp destination from 320px through desktop.

### Homepage visual review (15D-AI-5C-4J)

Review every section beside its neighbours in both languages. Check actual image dimensions, crop, column edges, typography, shadows and CTA hierarchy at mobile, tablet and desktop widths. Inspect short instructions for unnecessary words and awkward wraps. Compare equivalent competitor components when reviewing positioning. Read the full journey again independently of the plan. Report technical results, editorial judgement and remaining design concerns separately.

- Reserve yellow buttons for the hero, pricing and final quotation. Use “Get a Free Quote” / “免費報價”. Use deep orange arrow links for About, service areas, FAQs and guides on both homepages. Keep a transparent background, 44px minimum target and accessible orange text on hover on light surfaces without underlines. Reserve the outlined style for pricing paired with a yellow quote button. Check keyboard focus and pointer states.
- Place the shadowless white Google pill after the H1, 16px above the 48px WhatsApp button. Retain the WhatsApp icons. Keep the existing multicolour mark, proportional gold stars and live review figures together at 36px high. Hide it without data. Never include moving services in the homepage H1.
- Keep the three-step booking sequence, availability conditions and advance call. Compact tablet service imagery while preserving full descriptions. Keep the one-line item enquiry and accessible expandable directory. Align the three clearance rows beside the whole-flat photograph and retain the restaurant case link.
- Homepage About and award (15D-AI-5C-4N). Keep the truck photo and one-truck Hong Kong family story, services, local employment and over 20 years of experience attributed to individual crew members. Link Our Story / 我們的故事 to the localised story page. Beneath the story use a compact white recognition row with subtle dividers. Show the approved transparent /hkct-business-awards-2024.png uncropped, beside left-aligned text at 768px and above, stacked above centred text below 768px. Preserve the 2024 award name, moving category and Speedy Move Company Limited in the body font without shadows. Verify both routes, responsive wrapping and transition to service areas.
- Use “Service Areas” and “Removal and Disposal Guides” in English, 香港服務地區 and 棄置傢俬指南 in Chinese. Break the donation answer into readable blocks with the same FAQPage text. Retain the photo or video, district and date request in the closing quote.

### Homepage journey and section purpose (15D-AI-5C-4C–4I)

For every page, document each section’s purpose, customer intent, heading fit, unique contribution, next action and search relevance before editing. Review the full journey in both languages for service focus, order, repetition, internal destinations and mobile scrolling. Compare with relevant competitors when assessing positioning. Map each moved fact or condition to a verified destination. Report editorial decisions separately from automated checks.

On / and /zh/首頁/ keep junk removal first and furniture disposal second. Preserve the approved hero, SEO title and one WhatsApp button. Link the compact rating above it to the Google profile using the same current score and count as reviews. Hide the badge without data. Keep these 11 H2s in sequence by purpose:

1. Explain three steps on homepages only. Photos or video, free quote usually within ten minutes after details, booking and conditional same-day pickup in as little as one hour with a 15–30 minute call and collection inside. Preserve four-step disposal pages.
2. Route customers through four service cards including moving with disposal and demolition coordination. Retain standalone moves and localised links.
3. Show the HK$980 single-item minimum, inclusions, access, parking and Discovery Bay costs, pricing guide and WhatsApp.
4. Establish trust through the existing recent and pinned reviews.
5. Identify items through eight photo tiles, then one keyboard-operable directory containing the original 14 categories, icons and 34 destinations in initial HTML. Verify outer and inner disclosures and hover with both open.
6. Explain delivery timing, handover and commercial clearance. Retain the West Kowloon restaurant evidence and case link.
7. Combine the family story, local workers / 本地師傅 and original 2024 moving award under About Speedy Move. Preserve the truck, extracted HKCT logo, title and recipient.
8. Confirm coverage and village access with the skyline and service-area link.
9. Resolve objections under Frequently Asked Questions / 常見問題 with eight single questions in order — availability, dismantling, stairs, paid collection and donation, moving together, additions, deposit, payment methods. Keep charity acceptance, transport and disposal charges and the donation link. Preserve the localised More FAQs action. Keep booking contacts, date, address, fees, deadlines, weather exceptions, deposit and Terms on dedicated FAQ pages.
10. Support research with three guides. Use furniture, flat clearance and mattress in English. Keep 棄置傢俬指南 with furniture, mattress and recycling in Chinese. Keep the office article elsewhere.
11. Close with a free quote request for photos or video, district and date. Preserve the map, contact methods and footer.

For routine homepage changes check the affected homepages only. Reserve the full consistency suite, --headings, --categories and --preservation for sitewide changes, wider failures or an explicit full review. Inspect expanded FAQs and FAQPage parity, keyboard operation, pointer states, line endings, transitions, placement and widths on mobile, tablet and desktop without screenshots. These homepage-specific instructions supersede earlier homepage ordering and step counts.

Each FAQ summary asks one direct question. Review intent even when there is only one question mark. Separate payment timing from methods, cancellation from rescheduling, and independent services with different restrictions. Keep examples and conditions in the answer. A single request about a joint booking or list can stay together. Preserve all fees, dates, limitations, evidence, links and language-specific instructions. Never guarantee photo availability. Keep existing FAQPage entries synchronised with the visible answers.

Before sign-off check headings on affected routes and their translations. Use --headings and the full consistency check for sitewide heading changes, wider failures or an explicit full review. Verify the rendered H1–H6 hierarchy, shared cards, section anchors, label-dependent templates and split accordion controls on mobile and desktop. Compare copy, links and media with the pre-edit pages. Review any inventory changes individually.

### Homepage services, items and clearance (15D-AI-5C-4M)

Keep the four single-link service cards in two columns. Lead with junk removal and furniture disposal. From 960px, place moving and demolition images to the left of their descriptions. Below 768px use the compact summaries and 5:4 item crops. Keep all eight item photos, two mobile or four desktop columns and both short parent links. Keep the expandable directory between items and clearance.

Use /furniture-disposal/whole-flat.webp once per homepage with localised alt text. At 960px and above centre it on the right against all three left-aligned, divided rows. Below 960px show the full photo below the heading before the rows. Check both workers and the cabinet remain in frame. Preserve delivery availability, separate final-day collection, access restrictions and the West Kowloon restaurant case (over 2,000 sq ft in two days). Check all 15 links including the localised restaurant anchor. Run `npm run check:consistency -- --homepages` for focused verification in addition to the full pre-release checks.

### Homepage pricing order (15D-AI-5C-4L)

On both homepages keep the hero and highlights, process, pricing, reviews, four services, then eight item tiles. This supersedes earlier homepage ordering. Keep the HK$980 single-item minimum, inclusions, price confirmation before work, parking and Discovery Bay exceptions at cost against receipts, local pricing guide and WhatsApp action together. Check the transitions at mobile, tablet and desktop widths.


### Homepage copy (15D-AI-5C-4O)

Preserve the bilingual hero, H1, SEO titles, link destinations, short mobile summaries, reviews, award and category listings. Keep the one-truck family story and attribute experience to individual workers. Preserve service examples, commercial access and timing, separate collections, delivery coordination and the West Kowloon example. Keep the final free quote request specific to photos or video, district and preferred date. Run the homepage checker and compare FAQPage answers with all eight visible answers.

Keep Send Photos / 傳送相片, Get a Free Quote / 免費報價 and Sit Back & Relax / 輕鬆清走. Retain the usual 10-minute quote after enough information, conditional same-day availability, earliest one-hour arrival and 15–30 minute call. Preserve the HK$980 minimum even for one item, inclusions, advance confirmation and both receipted exceptions. Keep donation costs, access, extra-item agreement, deposit, balance and card fee conditions in both languages.


### Homepage quotation journey (15D-AI-5C-4S)

On both homepages request item photos or video, district and date in step one. Phase 15D-AI-5C-4W keeps all seven details in the editable WhatsApp draft from lib/home-quote.ts. End each homepage with one Contact Us / 聯絡我們 H2, one centred WhatsApp sentence requesting photos, location and preferred date, then the existing yellow free quote button. Keep all seven details in the editable draft only. Keep phone, email, address and the localised map below the action. Omit the duplicate WhatsApp number row on homepages. Keep the footer WhatsApp link separate. Keep the language strip “English & Chinese” / “中英文服務”. Keep the HK$980 minimum even for one item, price factors, combined collection savings, photo, four inclusions, advance price confirmation and both at-cost exceptions with receipts. In the WhatsApp draft, retain the full checklist. Include photos or video, dismantling, district with street and building, direct lift or transfer or no lift, stairs, parking availability and distance, and preferred moving or disposal date. Only hero, pricing and final yellow quote actions use the draft. Preserve general links and the separate unlisted-item enquiry. Keep the homepage link inventory strict. Verify only the three approved WhatsApp destinations change, compare decoded messages and never send a test enquiry. Run the homepage consistency check at mobile and desktop widths.


### Homepage accessibility (15D-AI-5C-4U)

This supersedes earlier yellow hover guidance on light homepage surfaces. Keep #AD5000 for normal text links and use --home-link-hover (#C44400) on white and cream for hover, with no underline or fill. Preserve brand yellow on dark surfaces, photographic tiles and quote buttons. Keep the Google review track a keyboard-focusable region labelled Google customer reviews / Google 客戶評論 with a visible focus outline. The language switch accessible names are 繁體中文 and EN — English, matching the visible 繁 and EN. Run the homepage checker and a separate mobile and desktop accessibility scan. Keep this exception scoped to the two homepages.

### Homepage reviews and pointer feedback (15D-AI-5C-4V)

On both homepages below 880px, serve three recent reviews followed by three pinned reviews in one native swipe track before JavaScript runs. Keep pin markers, full review controls and circular navigation after hydration. Check first load without scripts, resize across 879/880px and verify the separate desktop pinned row.
For homepage service and guide cards with one destination, lift the card 3px with a light shadow, zoom its image 3% and move the action arrow 4px right over 200ms on fine pointer hover or keyboard focus. Keep headings dark and the action deep orange without underlines. Standalone arrow links move just the arrow. Preserve visible focus and disable motion for reduced motion. Leave photo tiles, reviews and informational panels alone. This homepage rule supersedes earlier action-only card guidance.

### Shared Google review link (15D-AI-5C-4X and 4Y)

On both homepages and all 41 service pairs use “Read all reviews →” and “查看所有評論 →” inside the existing Google profile link. Apply --text-link to the label and decorative arrow only, with --home-link-hover on hover and keyboard focus. Reuse the 4px homepage arrow movement and respect reduced motion. Keep the focus outline, rating, count, stars, Google artwork and individual review controls intact. Use the shared arrow in the rating and fallback states. Run npm run check:consistency -- --review-links on localhost to check all 84 pages, including pointer hover, keyboard focus and mobile reduced motion.

### Compact Google rating summary (15D-AI-5C-4Z)

On both homepages and the 41 bilingual service pairs, below 640px centre three rows independently. Pair the rating with five stars, then the live review count with the Google wordmark, then place the localised review link on its own row. Use 10px within pairs and 6px between rows. Keep the entire summary one accessible link. Retain the logo and link fallback when rating data is unavailable. At 640px and above keep the existing desktop row and spacing. Run the --review-links check at 320, 390, 450, 639, 640 and 1440px, measuring the visible elements including the SVG.

### Homepage simplicity (15D-AI-5C-4AA)

On / and /zh/首頁/ keep three short process steps. Bold only the step labels. Keep 10 minutes / 10 分鐘 and 1 hour / 1 小時 at body weight and together on one line, with the information and availability conditions and the 15–30 minute advance call. This applies only to the homepages. Retain delivery timing, separate collections before handover and the two-day West Kowloon restaurant example. Keep the one-truck family story, local workers’ experience, all 18 districts and village access guidance. Preserve guide previews, links, photos, skyline fades and award. Measure actual gaps around photos and banners before adjusting spacing. Check both languages with npm run check:consistency -- --homepages.


## Furniture Disposal clearance pages (15D-AI-5C-6K-1 through 6K-5)

This order supersedes earlier generic service instructions for /furniture-disposal/ and /zh/棄置傢俬/ only. Keep the Furniture Disposal and 棄置傢俬 H1s. Use 「由全屋清場到多件傢俬，最快即日上門清走。」 and its English equivalent. Keep smaller collections available with the HK$980 minimum. Prioritise full flats and offices, then shops, restaurants and warehouses before item links. Use exactly three steps on this pair only, overriding legacy four-step checks. Keep photos or video, room coverage, district and date in step one. Combine quoting and booking in step two, including the usual ten minutes and extra assessment time for larger jobs. Preserve conditional one-hour arrival, dismantling and the 15–30 minute call in step three. Keep other disposal processes unchanged. Retain two pricing paragraphs with the per-collection minimum and cost factors, three reviews and the trust strip. Put four accessible localised shortcuts before full flat clearance. Check all four anchors below the sticky header and the existing warehouse shelving photograph on mobile and desktop. Keep comparison photos with the office example and the award aligned with the content after warehouse clearance. Preserve recycling, service areas, ten FAQs, four related categories, guides and contact details.

Residential quotes use photos or video. Free inspections for large commercial and warehouse clearances depend on initial assessment. Review stock by type and quantity, racking and machinery individually. Keep access, time and disposal conditions. Retain the seven localised WhatsApp prompts and a keyboard-accessible checklist linked from step three.
Run the consistency checker, --main-services and --process-audit. Verify both localised destinations, timing conditions, commercial scope and review sources. Keep appliance steps independent.


## Mobile category accordions on the eight main pages

On both homepages (14 categories), Furniture Disposal (4), Junk Removal (6) and Appliance Removal (4), keep two equal columns below 768px. Preserve the homepage disclosure, all icons, labels, localised destinations and native named details. Allow two-line labels without reducing type size. Keep each pair aligned, open one full-width panel below its row and keep the desktop layout from 768px unchanged.
Run npm run check:consistency -- --categories for shared category changes. Check first load, resizing, both columns and keyboard use.

## Furniture Disposal operational copy (15D-AI-5C-6Q)

For /furniture-disposal/ and /zh/棄置傢俬/ only, supersede 6K machinery wording. Limit warehouse clearance to office furniture, standard shelving, packing materials and stock assessed by type and quantity. Assess large shelving access and loading individually. Keep Warehouse Moving independent. Keep three steps with careful handling, final checks with the customer or representative and free WhatsApp completion photos requested before work. Keep phased pickups and optional basic sweeping in the flat section. Keep ten FAQs with building access second and authorised attendance third.
Separate receipted parking and Discovery Bay entry fees from advance quotes for protective coverings and fixed fittings. Offer free formal quotes, invoices and company receipts to residential and commercial customers. Facility receipts depend on advance confirmation for dedicated truckloads. Keep three office item bullets and four commercial conditions covering conditional inspections, customer-arranged approvals, goods lifts and registration, advance insurance review and conditional hours. Use one yellow commercial CTA before the award matching the seven-point pricing draft. Check both languages, both unchanged homepages, --main-services and --process-audit without screenshots.

## Furniture Disposal final checks (15D-AI-5C-6S)

On the two main Furniture Disposal routes, keep Step 3 in two short parts. Preserve availability, one-hour arrival, the 15–30 minute call, dismantling, careful handling, the final check with the customer or representative and free WhatsApp completion photos requested before work. Keep formal quotes, company invoices and receipts free for residential and business customers with billing name and reference supplied in advance.
Scope reduced-motion instant anchor scrolling to the clearance article routes. Preserve standard smooth scrolling and both homepages. Test Enter from Step 3, immediate checklist expansion below the header and Tab to its summary in both languages. Run the localhost consistency and process audits without screenshots.

## Furniture Disposal simplicity (15D-AI-5C-6U)

This replaces the 6K, 6Q and 6S placement rules for the two main Furniture Disposal pages only. Keep three short steps including conditional timing, the advance call and a final check. Keep the minimum, inclusions, receipted charges, advance quotes for protection and fixed items, residential and commercial examples, and eligibility for free site visits visible. Go directly from the item heading to the furniture cards. Keep three commercial disclosures before the yellow quote action and two after recycling for documentation and alternative disposal. Use native details with keyboard focus and server-rendered content. Verify the refuse-point photo, FEHD links and 1088px layout with the last disclosure open.
Keep ten single-question FAQs. Put phased pickup availability and separate quotes in answer 2, authorised access, final checks and free completion photos requested before work in 3, and careful handling, heavy tops and separately priced protection in 7. Keep room, office, restaurant route and warehouse stock and loading instructions in the quote checklist. Preserve the seven WhatsApp prompts and reduced-motion behaviour.
Compare visible main text and height at 390 × 844 with disclosures closed. Keep the homes, metadata, links, images and service graph protected. Test expanded rows, keyboard and mobile overflow in both languages, then run the default, --main-services and --process-audit localhost checks. Preserve factual conditions over numerical length goals.

## Furniture Disposal layout (15D-AI-5C-6W)

These rules supersede earlier placement instructions on both Furniture Disposal routes only. Keep the three-step process and all seven WhatsApp prompts. Follow 6Y for quote and contact placement. Leave both homepages unchanged.

Keep all four clearance anchors without the detached shortcut strip. Follow reviews with one flat clearance photo and three compact text rows, the 12-second video and sweep conditions. Match warehouse to restaurant scale (1088px maximum), with the warehouse photo on the left on desktop. Follow the warehouse section with the 6Y commercial feature.

## Furniture Disposal catalogue (15D-AI-5C-6X)

On both main Furniture Disposal pages use No Hidden Fees / 無隱藏收費 and retain the parking and Discovery Bay exceptions. Use the commercial layout specified in 6Y. Show eight tiles covering all nine furniture services, with outdoor furniture and pool tables last. Keep mattress types and box springs in the furniture section. Other Items We Collect / 可一併清走的物品 covers appliances, fitness equipment, household items and electronics in that order. Preserve both homepages and their full catalogues. Check --categories after changes.

Check eight furniture tiles in two columns below 1024px and four from 1024px. Test mattress and bed frame destinations independently. Verify mobile order, desktop alignment, keyboard expansion, and localised contact links without screenshots. Run the default consistency, --main-services and --process-audit checks before release.

## Furniture Disposal enquiry flow (15D-AI-5C-6Y)

On the two main Furniture Disposal routes these requirements supersede earlier checklist, commercial, FAQ and contact guidance. Keep the three steps and adjacent photo, with no extra quote checklist or jump. Retain all seven WhatsApp fields. Place residential remote quotes, work area photos, handover deadlines, stock assessment, access and hygiene details where they apply.

Use the existing office quotation photograph in Commercial Clearances / 商業清場安排. Centre the section at 1088px maximum, stacking below 960px. Retain conditional free site visits, advance out-of-hours requirements, crew and vehicle information and a commercial quote link. Customers arrange approvals, lift bookings and registration. Keep insurance checks in FAQ 7 and shop access filming advice in the commercial quote disclosure. Keep the nine approved FAQs.

Keep bookcases and dressers with wardrobes and baby grand and digital models with pianos. Keep one short WhatsApp enquiry under the grid. Check the linked piano and mattress pages for keyboard, organ, box spring and mattress material coverage. Match the homepage contact button using the furniture draft and show the phone once in contact facts. Keep the homepages unchanged. Test FAQ keyboard controls, quote destinations, image loading and responsive layout on localhost without screenshots.

## Furniture Disposal interactions (15D-AI-5C-6AA)

These rules supersede older hover guidance on /furniture-disposal/ and /zh/棄置傢俬/ only. Keep both homepages unchanged. On the hero, View Pricing / 查看收費 is white with a persistent underline and turns #FBBA25 on hover, focus or press. Keep a visible focus ring and language switch feedback. On light surfaces use #AD5000 to #C44400 for text links. Service areas, more FAQs and all articles use transparent arrow links with at least 44px targets. Preserve the outlined pricing button, yellow quote actions and category styles.

Use one native link covering each single-destination furniture card. Keep the two independent bed and mattress links with no full-card target. Match homepage guide motion on guide cards and all eight furniture cards, including Beds and mattresses. Centre the final WhatsApp button under the Contact Us heading in both languages at every width. Lift 3px, deepen shadow and zoom the image 3% over 200ms on fine-pointer hover and keyboard focus. Keep headings and descriptions stable. Give touch users press feedback, preserve carousel swiping and suppress motion for reduced-motion users.

Test pointer hit targets on photos, both bed links, link colours after transitions, keyboard focus, arrow movement, reduced motion and mobile taps. Run check:consistency and --main-services on localhost without screenshots. A colour change alone does not verify a card interaction.

## Homepage and Furniture Disposal hover consistency (15D-AI-5C-6AB)

On both language pairs this supersedes earlier hover colours. On light surfaces secondary links, review links and guide actions change from deep orange (#AD5000) to burnt orange (#C44400) without underlines. Move guide arrows 4px once and disable motion with reduced motion. Preserve hero and photo feedback, quote buttons and other routes. Hover or press changes language text to brand yellow or desktop flag opacity to 0.8 without a yellow border. Keep the white keyboard focus outline. Test pointer, touch and focus on localhost.

## Homepage and Furniture Disposal interaction review (15D-AI-5C-6AC)

Review each section for hierarchy and spacing, typography and colour, hover/focus/touch feedback, desktop and mobile layout, and parity with the localised homepage. Match language text to View Pricing on hover (#FBBA25), with no pointer border. Keep desktop flags at 80% on hover and preserve keyboard outlines. Inventory every directional text link including expanded FAQs. Verify the arrow itself moves 4px once on hover and keyboard focus, with no movement under reduced motion. Keep 16px below recycling cards before receipts on mobile and 24px from 768px. Measure the visible gap on both routes. Use #C44400 for secondary link hover with a subtle .45px currentColor text shadow for emphasis without reflow.

## Full review buttons (15D-AI-5C-6AD)

On both homepages and Furniture Disposal pages, keep full review dialog buttons deep orange (#AD5000). On fine pointer hover use burnt orange (#C44400) with a .45px currentColor text shadow, no underline, arrow or layout shift. Preserve keyboard outlines and focus return after Escape. Test available long reviews at 390px and 1440px. Short reviews need no button. Keep the separate Read all reviews navigation arrow.

## Furniture Disposal hero pricing links

Keep the 0.2em-offset underline visible in every state on both hero pricing links. Verify white at rest, brand yellow on hover, press and keyboard focus, and a visible keyboard outline at mobile and desktop widths. The separate outlined pricing buttons remain without underlines.

## Furniture Disposal customer FAQs

Keep nine direct questions in both languages, covering full-flat timing, staged collection, attendance, built-ins, oversized furniture, stairs, office approvals, moving with disposal and office reinstatement in that order. Preserve customer responsibility for bookings, separate quotes, handover deadlines, access, consent and protection conditions. Keep the conditional one-hour arrival in the process, single-item and multi-truck minimums in pricing, and disconnection limits with one localised service link in the appliance accordion. Test all nine disclosures, the appliance panel and narrow layouts. Leave homepage FAQs unchanged.

## Furniture Disposal simplification (15D-AI-5C-6AJ)

For both main Furniture Disposal routes, this replaces earlier process, pricing and commercial copy rules. Protect both homepages. Keep three steps, the qualified 10-minute estimate, larger-job exception, scheduling, conditional one-hour arrival, 15–30 minute call and final check. Preserve the seven-field WhatsApp draft and keep contact copy short.

- Keep HK$980, the one-item minimum, grouping benefit, four inclusions and advance price confirmation visible. Use one short introductory paragraph. Put price factors, separate-day minimums, same-day truckloads, parking and Discovery Bay receipts, built-ins, fixed fittings and protective coverings inside #clearance-fees. Keep the hero jump distinct from Full Pricing Guide / 查看服務收費.
- Keep flat, office, restaurant and warehouse introductions short. Retain the handover examples, office exclusions, restaurant evidence and warehouse mini-storage example. Keep one commercial photo, three conditions and one CTA. Use #commercial-quote-details for work area photos, deadlines, building restrictions, filming the loading route, stock quantities and large shelving assessment. Avoid repeating instructions elsewhere.
- Keep nine FAQs. Residential remote-only quotes belong in FAQ 1, fixed fitting exclusions in FAQ 4, narrow access, cutting consent and protection in FAQ 5, and approvals and insurance in FAQ 7. Preserve all service, recycling, donation and FEHD links and both guide cards.
- Check all five information disclosures closed and open, price visibility, keyboard operation, mobile reading order, aligned text and images, two-column mobile cards and unchanged font sizes. Compare the rendered pages and links with both homepages without screenshots.

## Bilingual service voice (15D-AI-5C-6AK)

- Use the approved homepage in each language as the voice reference for all service pages. Read the whole page aloud as a helpful WhatsApp reply. Give each section one customer decision. Lead with what we can do and use short, direct sentences, natural contractions and everyday Hong Kong Traditional Chinese with 你、我們、師傅. Adapt each language independently.
- Prefer “We’ll confirm the price before we start” and “開工前，我們會先跟你確認收費”. Avoid bureaucratic filler, forced friendliness, sales promises and repeated photo requests. Put specialist instructions once beside the relevant quote details.
- Check purpose, tone, simplicity, repetition, mobile readability, next action, search relevance and factual accuracy from hero through contact, including expanded answers. Keep exact prices, exceptions, assessment conditions, deadlines and customer responsibilities. Preserve customer quotations and formal terms where precision matters.
- Review the checker’s editorial prompts for formal phrasing, long sentences and duplication in context. They are advisory. Report human editorial findings separately from technical results. Verify both languages against their homepages before sign-off.

## Furniture Disposal clearance layout

- On both main Furniture Disposal pages keep two residential blocks. Group the 12-second video and free basic sweep on request with handover. Exclude professional cleaning. Combine one or more items, indoor pickup and leaving other belongings in place in the second block.
- Keep four office collection categories, the confidential document exclusion, relocation and reinstatement links and before/after evidence visible. Group dismantling, signs, carpet and adhesive exclusions and separate quotes for coordinated services in #office-dismantling. Use the standard collapsed disclosure. Check keyboard operation and wrapping in both languages, including the open state.
- Place Furniture We Collect / 常見棄置傢俬種類 immediately after customer reviews and before Full Flat Clearance / 全屋清場 on both main Furniture Disposal routes. Keep all eight cards and the enquiry link together.
- In both Furniture Disposal receipt disclosures, separate free formal quotes, invoices and Speedy Move receipts for homes and businesses from disposal facility receipts. Request the billing name and any reference in advance. For dedicated truckloads, ask customers to check facility receipt availability before booking. Never promise a facility receipt or imply it is free.

### Junk Removal — 15D-AI-5C-9C through 9K

- On /junk-removal/ and /zh/清理垃圾/ preserve the existing H1, title, canonical, paired language, hero image and Service graph. Keep friendly, direct wording for mixed items and full property jobs. Do not copy furniture-only promises. Use the shared rating, four homepage benefits and Trusted By strip. Check the rating against the live review source.
- Keep three steps, HK$980 pricing, three reviews, six linked item cards (two columns below 1024px, three above), then home, office and warehouse clearance. Preserve commercial arrangements, the storage film and both flat videos, compact HKCT mark, disposal guidance, service areas, eight single-question FAQs, six categories with 27 specialist links, two localised guides and one centred contact action.
- Keep the same-day minimum distinct from separate dates. Retain disclosed access, packing, extra materials, receipt costs, stock and machinery assessment, data exclusions, prohibited items, customer-managed building arrangements and basic sweeping limits. Residential quotes are remote only. Large commercial site visits depend on assessment. Never guarantee a disposal facility receipt.
- Keep the seven prompts in the three localised WhatsApp quote links. Avoid a second visible checklist. Check full-card pointer and keyboard interaction, reduced motion, arrow feedback, expanded disclosures, mobile wrapping, image loading and alignment on both routes. Run npm run check:consistency -- --junk and review shared surfaces after shared edits. Treat historical four-step and separate checklist instructions as superseded for this pair only.

### Junk Removal mobile actions (15D-AI-5C-9M)

Keep the English same-day availability sentence with the existing process conditions. Preserve the Chinese hero independently. Keep all six descriptive item actions at normal type size. Group only the last word with its arrow and allow earlier words to wrap. Verify actual line positions on both routes with npm run check:consistency -- --junk. Reject isolated arrows, split English words, clipped labels or more than three action lines. Keep row alignment, whole-card interaction and reduced-motion support.

### Junk Removal and Furniture Disposal comparison (15D-AI-5C-9N)

Use the corresponding Furniture Disposal page as the visual reference for each Junk Removal language. Run npm run check:consistency -- --junk on localhost without screenshots. Compare the logo strip to process gap, centred steps and photo, step numbers, pricing photo and text order, quote controls, card type, FAQs, award, guides and contact. Preserve the Chinese hero, localised content, destinations and service-specific photos. Keep six Junk Removal cards in two columns below 1024px and three above, with each arrow beside its final word.

Keep both full-flat comparison videos side by side even at 320px. Use equal columns, uncropped 9:16 footage, native inline controls with fullscreen available and captions below. Verify the actual rendered bounds against the reference and check narrow widths for clipping. Keep Furniture Disposal unchanged when aligning Junk Removal.

### Junk Removal controls (15D-AI-5C-9O)

Reserve yellow for quote actions. Centre the final WhatsApp action under the contact introduction on desktop and mobile. Use an outline for secondary pricing beside a quote, keeping the hero pricing link underlined. Use deep orange arrow links for service areas, more FAQs and all articles. Keep donation resources deep orange inline links. Guide cards need an independent arrow span and the shared 40px white circular mobile controls with 16px icons.

Run the focused --junk comparison in both languages, including 503px. Check actual control backgrounds, generated arrows, dimensions, contact alignment and award size against Furniture Disposal. Test pointer hover after transitions, keyboard focus and both carousel directions. Preserve reduced motion. Checking heading fonts alone cannot establish control consistency.

### Section coverage and regression tests (15D-AI-5C-9P)

Compare both Junk Removal routes to their localised homepage and Furniture Disposal references with npm run check:consistency -- --junk. Inventory the rendered header, headings, benefits, logos, award and footer in order. Investigate any new, missing or reordered section before updating the inventory. For each section report PASS, INTENTIONAL with reason, REVIEW for unverified items or FAIL. Do not sign off unresolved differences. Check the content and purpose separately from the measurements.

Compare actual controls and card surfaces, icons, headings, alignment, padding, gaps, image ratios and stacking. Use the shared .furniture-routes treatment for the three disposal outcomes, with the refuse point photo in the second disposal accordion. Keep 16:9 guide images. Retain service-specific hero, clearance examples, video format and catalogue size. Validate missing-icon, background, heading alignment, column and spacing regressions only in disposable browser DOM. Never change the reference pages or relax baselines to match a failing target.


### Appliance Removal parent pair (15D-AI-5C-10C–10O)

Use Furniture Disposal as the reference for /appliance-removal/ and /zh/棄置電器/. Keep both SEO titles and all specialist destinations unchanged. Use 棄置 + item for all ten Chinese appliance card links, 上門清走 in service copy, 嵌入式焗爐及蒸焗爐拆卸 and 了解焗爐棄置服務 for the fitted oven section. Reserve 回收 in body copy for actual recycling, government programmes and educational content. For paid removal services never imply a buyback. Keep short English appliance examples and test rendered text with wrapping spans. Centre each card in the viewport and wait for both link hover and the completed lift in pointer tests. Describe water heaters as items we collect (一併清走), never as a buyback or 熱水爐回收服務 offer. Explicitly state in the FAQ that collection is paid and we do not buy used appliances or scrap. Keep specialist disconnection guidance. Retain toasters, heaters, humidifiers, blenders, wine fridges, fridge types, TV types, accessories and scanners in the expandable examples below the ten appliance cards. Lead with paid collection from HK$980, conditional same-day availability and a free quote. Preserve commercial assessment, specialist disconnection limits and the distinction between paid removal and eligible free recycling. Never promise scrap purchases, installation or universal recycling.

Keep the live rating, four benefits, Trusted By, three timed steps, pricing, reviews, ten linked cards (two per mobile row, four on wide screens), fitted appliances, three disposal outcomes, coverage, ten single-question FAQs, Other Items We Collect / 其他可一併清走的物品 (傢俬、床褥、家居雜物、健身器材) in a two-by-two mobile grid with four expandable panels, three guides and one centred contact action. Keep all seven quote prompts in WhatsApp. Use friendly Hong Kong wording, localised links, real card hover and keyboard focus. Check both routes using npm run check:consistency -- --appliance without screenshots. Preserve specialist page exceptions and all release safeguards.

For 10M, measure the pricing, recycling and guide grids themselves against Furniture Disposal. Centre them at 1,088px maximum. Check three cream outcome cards side by side on desktop and stacked on phones. Compare computed process, pricing and contact typography. Check the last two appliance tiles share a desktop row. Hover both phone and email, including their icons, and verify deep orange (#ad5000) after transitions. Keep focus visible.

Keep the minimum and extra charges visible. Put all cost factors in the expandable price breakdown. Retain the short water heater list, specialist connection and commercial assessment FAQs, conditional free site visit, window and split AC differences, replacement installation limits and localised #weee guide links. Verify guide anchors and describe the actual furniture pricing destination. Keep the two parent pages separate from individual appliance services.
