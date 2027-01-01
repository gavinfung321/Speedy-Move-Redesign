# Concurrent development

Use the maintained checkout for release tooling, release approval, production
verification and IndexNow. Use one linked checkout and one localhost port for
each independent editing task. A worktree isolates files and build output,
but Git history, remotes and the Windows user account remain shared.

## Start a task

From the maintained project folder, choose a fresh lowercase task name.

```powershell
node scripts/worktree.cjs create example-service
```

This creates a local branch named `dev/example-service` outside OneDrive.
It copies current tracked files including pending edits, the worktree helper,
release tools, this guide and new dedicated CSS files. It leaves unrelated
untracked files behind. List any additional reviewed project files after the
task name using forward slashes. Never supply credentials. Check for a ready
message before using the checkout. A failed copy is left for inspection.

Open the new folder in a separate Cursor window or Codex project. Use its own
dependencies and choose an unused port. For a fresh checkout only, run

```powershell
Set-Location "$HOME/Speedy-Worktrees/example-service"
npm ci --no-audit --no-fund
npm run dev -- --hostname 127.0.0.1 --port 3101
```

Do not reuse the primary project's node_modules, .next, .env or .vercel.
Features using private API credentials may be unavailable. Verify the actual
preview URL. Some project audits default to port 3000.

If present, the helper seeds the local Next.js development cache with the
public review snapshot, preserving the original time and retention period.
It does not transfer Google account access. If the preview reports a missing
review snapshot, first check that a review page in the primary preview works.
With the task server stopped, run `node scripts/worktree.cjs reviews example-service`
from the maintained folder to copy missing entries only. Existing entries
are never overwritten. A stale or missing snapshot still fails normal validation.

## Review the handoff

From the maintained project folder run

```powershell
node scripts/worktree.cjs status example-service
```

Git status includes inherited uncommitted edits. The helper compares working
bytes to the creation snapshot stored in the linked Git metadata. It lists
task changes and returns exit code 2 if the primary version of a changed file
has also diverged. It excludes ignored local files and credentials. An
unchanged task file may still be older than the primary version.

Review only the listed task changes. Compare both files in the editor and
bring the intended edits back to the maintained checkout. Reconcile conflicts
there without replacing another chat's work. Recheck status and run the
affected tests in the maintained checkout. Do not bulk stage, sync or merge
the inherited draft. Keep the checkout until the handoff has been verified.

Only the maintained checkout runs the guarded release workflow in AGENTS.md.
Publishing and IndexNow require separate approval. The CLI guard is a local
accident prevention measure. It cannot restrict account owners or external tools.
