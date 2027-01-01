# Slow releases and interrupted reviews

Use the maintained workspace and the approval process in AGENTS.md.

## Timing reports

When automated session time reaches 60 seconds, the session reports the
longest steps. If a staging receipt exists, it also tries to read the matching
Vercel deployment and build events. The JSON file under
`~/.speedy-move/timings` stores durations and cache evidence only for this
breakdown. Missing intervals stay unknown. The release result is independent
of these diagnostic reads.

Remote time spans deployment creation to READY. CLI overhead is the remaining
command time, including upload, startup and polling. It is not an exact upload
measurement. The other intervals fall inside remote time and may leave gaps.
Build gate time runs from the hosted command announcement through the public
file check. Approval wait and diagnostic collection are outside automated time.

## Review recovery

After staging stops before promotion, the session checks whether the exact
deployment can enter a fresh review. To repeat the check without uploading,
use the exact receipt ID from the session, never the newest folder.

```powershell
node scripts/release-flow.cjs recover dpl_REPLACE
```

This does not prove the original review failure has been resolved. If a
remote read failed, investigate and retry the eligibility check. For changed
source, tooling or assets, or an old receipt without input evidence, prepare
a new candidate. An outstanding lock, interrupted promotion or uncertain
alias requires investigation before any retry. Do not delete locks.

Only for an eligible candidate within an authorised release, follow the
printed review command. It repeats eligibility checks and runs the normal
review against fresh pages. Inspect the saved report and exact differences
before entering manual approval with the new review digest and independent
plan. A plan bound at staging must still match. Leave approval blank to stop.
No automatic promotion, rollback, rebuild or IndexNow submission occurs.
