# Cursor handover for appliance sub-services

Open the existing Speedy Move Redesign working folder. Preserve uncommitted edits. A fresh clone may lack the reviewed work. Read [AGENTS.md](../AGENTS.md) and the installed Next.js guides it requires before editing.

Follow the [appliance sub-service implementation plan](appliance-sub-services-implementation-plan.md) for order, content, checks and progress. The furniture plan is background only. Refrigerator Removal was published and verified in both languages on 31 December 2026. IndexNow received both refrigerator URLs on 31 December 2026 at 18:12 HKT (HTTP 200, 2 submitted, 0 skipped). Check the current release record before starting.

## Next task

Complete stages 1–4 locally for Washers and Dryers only.

- English [8560](../content/bodies/8560.html) at /washer-dryer-removal/
- Traditional Chinese [10640](../content/bodies/10640.html) at /zh/棄置洗衣機及乾衣機/

Review the matching [English refrigerator](../content/bodies/8590.html) and [Chinese refrigerator](../content/bodies/10719.html) pages as the appliance pilot. Use the same three-step process as Sofa [8395](../content/bodies/8395.html) and [10683](../content/bodies/10683.html), without a checklist jump. Keep the final WhatsApp quote checklist. Reuse current blog cards in a one-card carousel. Preserve washer-specific prices, connections, disconnection conditions, safety, photos, reviews, SEO and useful answers. There are currently five FAQs per language. Do not copy fridge-specific facts or force its photo count.

Check the existing renderer, shared styles and carousel before adding code. Compare live and local pages and capture the plan's search baseline if available. If Search Console access is missing, flag that gap. Never invent data. Test the pair at the planned widths, record results and outstanding checks in the appliance plan, then return both localhost links for review.

Keep checks focused. No sitewide crawl, deployment or IndexNow submission. Publication and IndexNow each require separate owner instructions. For later publication use the guarded workflow in AGENTS.md. Shared files contained unrelated edits at the last release. The refrigerator release selection is specific to that build and must not be reused for washers.

## When the owner says “go live”

Use PowerShell from the maintained project root. Follow the current [deployment policy](../AGENTS.md) if the scripts or rules change. “Go live” authorises publication of the requested changes only. It does not authorise IndexNow.

1. Read the last verified record. Match the deployment ID, source hash, rollback folder and production alias against the verified history. Stop on a mismatch, unexplained lock or interrupted promotion. Never choose the newest folder by date.

   ```powershell
   $releases = Join-Path $HOME '.speedy-move/releases'
   $current = Get-Content (Join-Path $releases 'current.json') -Raw | ConvertFrom-Json
   $current | Format-List
   $base = $current.folder
   ```

2. Compare approved files with that base. Isolate unrelated edits in the candidate only. Never swap workspace files, modify a rollback copy, upload the working tree or run direct Vercel commands. Edit shared components once. Let the guard derive affected owners, translations and required representative pages from the diff. Check shared changes at 390 and 1440 px in both languages. No sitewide crawl or full asset review. Retain automatic inventory, ownership, changed asset and referenced media checks. If scope is uncertain, isolate the change or add a tested ownership rule before upload. Never force a route list.

3. Before staging, independently write a UTF-8 JSON plan outside the workspace. Map each approved route to its exact sorted expected changed fields. The example below applies only if all four fields are expected on both washer pages. Adjust it after reviewing the actual edits. Never generate approval from the guard's output.

   ```json
   {
     "/washer-dryer-removal/": ["copy", "links", "markup", "media"],
     "/zh/棄置洗衣機及乾衣機/": ["copy", "links", "markup", "media"]
   }
   ```

4. Run one guarded session. The example assumes a saved plan and body-only edits. Include every other approved source file if needed, using forward slashes. Inspect automatic scope before upload. The session prepares the isolated copy, checks the build and offline evidence, stages and reviews it.

   ```powershell
   $plan = (Resolve-Path -LiteralPath (Join-Path $releases 'washer-8560-10640-plan.json')).Path
   $paths = @('content/bodies/8560.html', 'content/bodies/10640.html')
   npm run deploy:prod -- --session --plan "$plan" "$base" @paths
   ```

5. Inspect the saved review, actual diff, deployment identity, routes and changed fields against the independent plan. Check mobile and desktop, language switches, prices, FAQs, WhatsApp, links, media, metadata and schema. If anything is unexpected, leave the candidate unpublished. Source or tool changes require a new candidate and review. When everything matches, manually enter one JSON line with the reviewed `id`, `digest` and absolute `plan` path. Use the exact same path string as above, escaping backslashes in JSON. Never pipe the suggested approval back automatically. For an interrupted review of an unchanged staged build, use `npm run release:review -- <deployment-id> --session` and inspect the fresh report.

6. Verify the live results. Re-read `current.json` and the matching `<deployment-id>.verified.json`. Confirm the promoted ID, expected routes and passed candidate and live checks. Run `npm run check:consistency -- --verification` and confirm Search Console account access separately. Report unavailable access honestly. On failure, stop notifications and investigate the live alias. Never assume automatic rollback. Update the appliance plan with live URLs, deployment ID, checks and outstanding work. Report automated time and approval wait separately. Review timings if processing exceeds 60 seconds.

## When the owner separately requests IndexNow

Use only the requested live canonical paths. These examples use the refrigerator pair. Replace both paths for another service. Do not submit the refrigerator pages just because they appear here.

1. From the same maintained workspace, read the current verified production ID again and run a targeted dry run.

   ```powershell
   $live = Get-Content "$HOME/.speedy-move/releases/current.json" -Raw | ConvertFrom-Json
   $id = $live.deployment
   $urls = @('/refrigerator-removal/', '/zh/棄置雪櫃/')
   npm run indexnow -- --dry-run @urls
   ```

2. Check the recorded deployment against production, ownership key, sitemap membership, live and immutable page fingerprints, pending URLs and skipped URLs. Stop on errors, discrepancies or a changed deployment. If nothing is pending, report that and stop. Never use localhost, previews, retired URLs or `--all` for a pair.

3. Only with explicit submission approval and a successful dry run, send the same paths against that verified ID.

   ```powershell
   npm run release:indexnow -- --submit "--deployment=$id" @urls
   ```

4. Inspect the result and matching batch timestamps in `~/.speedy-move/indexnow/history.jsonl`. Preserve the append-only ledger on this release machine. HTTP 200 means received and 202 means pending verification. Neither guarantees indexing. Respect Retry-After on 429. Investigate interrupted attempts or stale locks before retrying. Never erase history to force a resend. Record submitted and skipped URLs and the response in the appliance plan.
