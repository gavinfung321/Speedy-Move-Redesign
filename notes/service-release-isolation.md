# Isolating a bilingual service release

## Dedicated service stylesheets

Treadmill Removal is the first extraction. Its source is
`app/services/treadmill.css`, imported by `app/site.css` after the global rules.
This separates edits in source. The browser still receives the shared bundle.

For the initial migration, prepare only the following three paths from the
verified parent. The package removes the exact old wrapper from the parent's
global CSS and checks the new file and import against that same parent.

```powershell
$base = (Get-Content "$HOME/.speedy-move/releases/current.json" -Raw | ConvertFrom-Json).folder
npm run release:prepare -- "$base" app/globals.css app/site.css app/services/treadmill.css
```

After the verified parent includes the migration, select only
`app/services/treadmill.css` for a style edit, plus the corresponding bodies
if they also changed. Review the stylesheet diff even when no page fingerprint
changed. The checker derives the pair from the literal marker in both trees.

Move one service at a time. A file named `app/services/example.css` must
contain only its existing `article.service-page:has(.example-types)` wrapper.
Insert its import immediately before review-controls.css. Compare both
languages on mobile and desktop because extraction changes cascade order.
Keep shared or ambiguous rules in globals.css. Refresh the local rehearsal
whenever the verified parent changes.

## Services still in globals.css

For an existing item service with changes to its two bodies and one dedicated
CSS wrapper, select both body paths from the body index and `app/globals.css`.
The normal deployment session and local preparation use the same selection.
For a local check only, use PowerShell with the reviewed body IDs substituted.

```powershell
$base = (Get-Content "$HOME/.speedy-move/releases/current.json" -Raw | ConvertFrom-Json).folder
npm run release:prepare -- "$base" app/globals.css content/bodies/EN_ID.html content/bodies/ZH_ID.html
```

Use a single top-level `article.service-page:has(.example-types)` block.
The marker must occur literally on both bodies and have no other consumers.
An existing marker must belong to the same pair in the verified base.
A new marker requires zero previous consumers and zero previous CSS references.
The isolated package replaces the block in place or appends a new one.
All other CSS comes from the verified base. Check the printed wrapper, both
routes and the actual candidate diff, including any draft styles left behind.
Stop if a required change is missing. Body files are copied in full, so first
separate unrelated edits within either selected body.

Body-only edits still use the ordinary affected-page workflow. Shared layouts,
catalogues, assets and other files keep their own release rules. Never force
routes, loosen the ownership checks or publish a local rehearsal. Follow
AGENTS.md for authorisation, review, promotion and separate IndexNow approval.
