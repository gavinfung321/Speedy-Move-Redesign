<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Paired English and Traditional Chinese pages

When editing either language, use `content/language-pairs.json` to find its counterpart and apply the equivalent change in the same task unless the user requests a language-specific edit. Keep service details, pricing, section order, layouts, calls to action and relevant metadata aligned. Adapt wording and line breaks to each language, and use the corresponding localised link destinations. For shared sections, check both rendered routes before duplicating an edit. Verify the affected content on both pages and check desktop and mobile for visible changes. If there is no counterpart, flag it.

## Project-wide UI review

Apply the skill guidance below to visible UI changes anywhere in the project, including shared components and homepages. “UI polish — use Emil and Impeccable” explicitly requests both. Pure SEO metadata and copy-only edits can skip the design skills. When wording changes affect the layout, check the rendered result.

For each visible service-page update (layout, spacing, components, CSS, section structure, or interaction polish), read and follow `.agents/skills/emil-design-eng/SKILL.md` before editing. For stronger critique/polish passes, also use `.agents/skills/impeccable/SKILL.md` (`/impeccable critique|polish|audit|…`, Codex `$impeccable …`). Codex copies live under `~/.codex/skills/emil-design-eng` and `~/.codex/skills/impeccable`. Follow the established furniture-page layouts. Keep short lists beside photos in one vertical column using `stacked-options`. Inspect the entire edited section in both languages on desktop, tablet and mobile, including the actual list alignment, wrapping, spacing, image and following paragraph.

## Heading line breaks

For every new or edited heading, check the actual rendered lines at desktop, tablet and narrow mobile widths (including 320px and 390px). For Traditional Chinese headings, break at natural phrase boundaries and keep question endings with their phrase. If just one or two characters or punctuation wrap onto a line, adjust the break or shorten the wording and check again. Keep the heading as one semantic element.

## Service-page heroes

Before recommending or applying hero copy, preview the exact wording on the relevant route at desktop and narrow mobile widths (include 320px and 390px). Check the rendered subtitle line count and that the heading, subtitle and quote button fit the hero. Start with one short sentence and move supporting details into the relevant section below. Report the widths and wraps actually checked.
