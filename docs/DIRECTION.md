# Meridian — architectural and visual direction

Meridian is the public evidence gallery for Yakir Yaacov's engineering work. It has two
entrances over a single source of truth:

1. **The plain entrance** (`index.html` and the case-study pages). Static, semantic HTML that loads
   in one request, works without JavaScript, and puts the résumé, three proofs and contact
   within one click. This is the first impression and the authoritative one.
2. **The kernel** (`kernel.html`). An opt-in workstation with a virtual filesystem and command
   interpreter generated from the same manifest. It is the second impression, and the
   implementation itself is the portfolio piece.

Neither entrance may say something the manifest does not.

## Principles

| Principle | What it means in code |
|---|---|
| Evidence before lore | Every project has a `stage` and an `evidence` level. A claim without a source is not rendered. |
| One manifest | `data/manifest.mjs` feeds the static pages, the kernel filesystem and the tests. |
| Static first | Pages are prebuilt by `tools/build.mjs` and committed. GitHub Pages serves files; there is no runtime server. |
| Progressive enhancement | The ASCII artwork, kernel and shader are additive. Remove all JS and every fact is still reachable. |
| Honest machinery | The terminal is presented as a virtual filesystem in the browser. `uname` says so. No fake processes, uptime, logs or scanning. |
| Restraint | No boot sequence, no gradient cards, no skill bars, no invented numbers, no web fonts, no third-party scripts. |

## Status vocabulary

Two independent axes, rendered on every project:

- **Stage** — `production` (used by real people or a client), `prototype` (implemented, not
  released as a product), `research` (exploration whose output is understanding), `concept`
  (named and described, no verified implementation), `historical` (past work, described from the
  résumé record).
- **Evidence** — `public` (anyone can open the source or play the artifact), `inspected`
  (a private source was read for this site, with a date), `reported` (the owner's record; not
  rerun or independently checked here), `unrecovered` (only the name is on record).

This follows the evidence labels in my planning notes (Production / Inspectable / Reported / Concept),
split into two axes so that "shipped but private" and "public but early" are both expressible.

## Visual direction

**Instrument paper.** The plain site reads like a well-set engineering notebook: warm paper,
near-black ink, one green carried over from the previous site and one vermilion signal colour
used only for focus, the cursor and live state. Hierarchy comes from type and rules, not boxes.

- **Type.** System font stacks only (zero network cost): a book serif for display
  (`Iowan Old Style`, `Charter`, `Georgia`), a grotesque for body (`system-ui`), and a monospace
  for data, metadata and the kernel. Mono carries the "workstation" voice; the serif carries
  authorship.
- **Layout.** A 12-column grid collapsing to one. Ledgers are tables, not card grids. Rules
  (1px lines) separate content; no drop shadows, no glass.
- **Dark mode.** Follows `prefers-color-scheme`. The kernel is always ink-on-black with paper
  text, because it is a different instrument, not a theme.
- **Motion.** Only where it carries meaning: the contour field drifts slowly; nothing bounces.
  `prefers-reduced-motion` renders a single still frame and disables transitions.

## Computational artwork

**Contour field.** An original procedural piece: a smooth scalar field (drifting Gaussian
wells over a low-frequency interference pattern) rendered as a topographic map in plain text.
Each cell that sits on an iso-line gets a glyph chosen from the local gradient direction
(`- / | \`), so the characters trace the contour direction rather than filling a brightness ramp.
Every fifth level is an index contour drawn heavier. The same function exists twice:

- `js/art/field.mjs` — pure function → ASCII grid (hero figure, `launch contour`).
- `js/art/shader.mjs` — the same field in GLSL with derivative-based anti-aliased iso-lines
  (`launch field`), with pointer interaction adding a well. Falls back to ASCII without WebGL.

The metaphor is deliberate: a contour map is how you make an invisible quantity legible, which
is what the evidence ledger does for the work.

## What is intentionally absent

Private planning notes contain career pipeline details, prices, finances, aliases, private
client figures, unreleased canon and internal projects. None of it is published here. Creative projects appear with premise-level descriptions only.
