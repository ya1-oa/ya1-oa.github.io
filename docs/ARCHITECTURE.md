# Meridian — architecture

This document is written so you can understand, rebuild and extend the site without me.
Read [DIRECTION.md](DIRECTION.md) for the why, and [LEDGER.md](LEDGER.md) for what is done.

## One diagram

```
                      data/manifest.mjs  ◄── the only place facts are written
                      data/articles.mjs  ◄── preserved legacy article bodies
                               │
            ┌──────────────────┼───────────────────────────┐
            ▼                  ▼                           ▼
   tools/build.mjs     js/kernel/tree.mjs           tests/*.test.mjs
   (Node, at commit)   (browser, at runtime)        (Node, in CI)
            │                  │
            ▼                  ▼
   *.html, sitemap.xml   virtual filesystem ──► js/kernel/shell.mjs ──► js/kernel/ui.mjs
   (committed, static)                          (pure interpreter)      (DOM binding)
            │
            └── hero figure: js/art/field.mjs pre-renders a still frame at build time;
                js/art/hero.mjs animates it in the browser; js/art/shader.mjs is the GPU twin.
```

There is no runtime server, no bundler and no package dependency. GitHub Pages serves the
repository root exactly as committed.

## Files

| Path | Role |
|---|---|
| `data/manifest.mjs` | Every public claim: site identity, experience, skills, services, writing, projects, research archive, and the `STAGES` / `EVIDENCE` vocabularies. ES module, importable by Node and the browser. |
| `data/articles.mjs` | Article bodies copied verbatim from the previous site (journal, Courier note, ASI Console markup). |
| `tools/build.mjs` | Static generator. `generate()` returns a `Map<path, string>`; `main()` writes it, or with `--check` fails if disk differs. All text goes through `esc()`. |
| `assets/meridian.css` | Design system for the plain site: tokens, layout, components, dark mode, print, reduced motion. |
| `assets/kernel.css` | Workstation styling (always dark). |
| `assets/mark.svg` | Favicon: two contour rings and a summit. |
| `js/art/field.mjs` | Pure contour-field renderer → two text layers (regular + index contours). |
| `js/art/hero.mjs` | Animates the home-page figure; pause control, IntersectionObserver, reduced motion. |
| `js/art/shader.mjs` | WebGL2 (or WebGL1 + derivatives) version of the field with pointer and keyboard interaction. Returns `null` when unavailable. |
| `js/kernel/vfs.mjs` | Immutable tree, `normalize`, `resolve`, `list`, `treeLines`, `walkFiles`. |
| `js/kernel/tree.mjs` | Builds the filesystem from the manifest; the `LAUNCHERS` list. |
| `js/kernel/shell.mjs` | Tokenizer, `;` sequencing, flag parsing, dispatch, history, tab completion. |
| `js/kernel/commands.mjs` | The command registry. |
| `js/kernel/ui.mjs` | DOM binding: log, prompt, navigator, launch stage, deep links. |
| `tests/` | `node:test` suites (no dependencies). `deny.mjs` is the privacy tripwire. |
| `tools/browser-check.py` | Local Playwright acceptance checks, optional axe-core WCAG run. |
| `.github/workflows/pages.yml` | `verify` (build check + tests) on every push and PR; `deploy` on `main` only, after `verify`. |

Generated (do not edit by hand): `index.html`, the eleven case-study pages, `archive.html`,
`research.html`, `resume.html`, `journal.html`, `courier-evidence.html`, `console.html`,
`kernel.html`, `404.html`, `sitemap.xml`, `robots.txt`. Run `node tools/build.mjs --list`.

Untouched from before: `Yakir-Yaacov-Resume.pdf`, `console.mjs`, `simulation.mjs`,
`writing/`, `images/`, `s-8c877a32ae39/`, `styles.css`, `css/`, `js/mainApp.js`, `projects/`.
See LEDGER.md for the recommendation on the legacy `projects/` pages.

## The evidence model

Each project has two independent labels (see `STAGES` and `EVIDENCE` in the manifest):

- **stage**: production · prototype · research · concept · creative · historical
- **evidence**: public · inspected · reported · unrecovered

Tests enforce the rules that make those labels mean something: `public` must link a repo or
playable page; `inspected` must carry a date; `unrecovered` entries may not describe
invented detail; every project lists what it does *not* claim (`limits`).

## The kernel

### Filesystem

```
/
├── bin/            one stub file per command (so `ls /bin` is truthful)
├── etc/
│   ├── motd
│   └── evidence    stage and evidence definitions
└── home/yakir/     ($HOME, start directory)
    ├── README  resume.txt  contact.txt  services.txt
    ├── work/       <slug>.md for every project
    ├── research/   <slug>.md for every archive entry
    ├── writing/    links to the articles
    └── lab/        field, contour, asi-console (launchable)
```

Nodes are plain objects. Directory children are stored in an object and looked up with
`Object.hasOwn`, so `__proto__`/`constructor` cannot be reached (tested).

### Interpreter contract

`shell.exec(line)` returns `{ lines, effects }`:

- `lines`: arrays of segments `{ text, tone?, href?, cmd? }`. The UI renders `text` with
  `textContent`; `href` becomes a link (only after matching `SAFE_HREF`); `cmd` becomes a button
  that runs that command line.
- `effects`: `{ type: 'clear' | 'launch' | 'navigate' }`. Commands never touch the DOM.

Input is capped at 512 characters. Pipes and redirection are refused with an explanation.
Nothing is evaluated: there is no `eval`, `Function`, `innerHTML` or dynamic import of input.

### Commands

`help ls cd pwd cat tree projects research resume contact services launch open grep history echo whoami uname clear exit`
(aliases: `man`, `?`, `logout`, `quit`). `help <command>` shows usage.

### UI details

- No boot sequence: the three-line message of the day is printed synchronously.
- `kernel.html?run=<command>` runs a command on load (used by links on the home page).
- Tab completes only when the prompt is non-empty, so keyboard users can still Tab out.
- History persists per tab in `sessionStorage`, guarded by `try/catch`.
- The navigator lists the current directory as buttons, so the kernel works on a phone
  without typing.
- `launch` opens a modal stage (`role="dialog"`, focus kept inside, Esc closes, focus returns).
- Table commands read `state.columns` (measured from the log width) and switch to a stacked
  layout under 72 columns.

## The artwork

`renderFrame(cols, rows, t, { seed, extraWells })`:

1. Five Gaussian wells move on Lissajous paths (`createWells`, `wellsAt`) over a fixed
   three-term interference pattern (`base`).
2. For each character cell: sample the field and its central-difference gradient.
3. Distance to the nearest of `LEVELS` iso-lines = `|v − round(v)| / |∇v|`. The cell is on the
   line when that distance is below half the cell's extent along the gradient. Cells are
   0.6 as wide as tall, which is why the threshold is anisotropic.
4. The glyph is the tangent direction (gradient + 90°) binned into `- \ | /`; every
   `INDEX`-th level uses the heavier set and goes to the second layer.
5. Off-line cells on slopes facing away from the light get a sparse, hashed `.` stipple.

The shader ports `base` exactly and receives the well positions from `wellsAt` each frame, so
the text and GPU renderers share one motion model. Anti-aliasing uses `fwidth`.

## Accessibility and progressive enhancement

- Plain site: semantic landmarks, one `h1` per page, skip link, visible focus, no JS required
  for any content (the artwork is pre-rendered). Ledger tables become stacked records under 640px.
- Motion: the hero has a Pause control; `prefers-reduced-motion` renders a still frame;
  the shader holds still and redraws only on interaction.
- The WebGL piece is keyboard-operable (arrow keys) and falls back to text without WebGL.
- Colour contrast verified with axe-core in light and dark schemes (see LEDGER.md).

## How to…

**Run locally**
```sh
python3 -m http.server 8765        # from the repo root, then open http://127.0.0.1:8765/
```

**Change a fact.** Edit `data/manifest.mjs`, then `node tools/build.mjs`, then
`node --test tests/*.test.mjs`. Commit the manifest and the regenerated pages together.
CI fails if you forget to rebuild.

**Add a project.** Append to `PROJECTS` with `slug, title, stage, evidence, evidenceNote,
domain, role, summary, stack, sources, limits`. Add `page: true` and `sections` for a case
study, `diagram` for an ASCII figure, `featured: n` to put it in the three proofs (keep three).
It appears automatically in the ledger, archive, sitemap and the kernel's `work/`.

**Add a research entry.** Append to `ARCHIVE`. Premise only; no unreleased canon.

**Add a command.** Add an object to the array in `createCommands` with `name, summary, usage,
run(args, ctx)`. Use `ctx.print`, `ctx.error`, `ctx.lookup`, `ctx.abs`, `ctx.effect`. Add a test
in `tests/shell.test.mjs`. It appears in `help`, completion and `/bin` automatically.

**Add a launchable piece.** Add to `LAUNCHERS` in `js/kernel/tree.mjs` and handle the target
in `openStage` in `js/kernel/ui.mjs`.

**Run browser checks**
```sh
pip install playwright && python3 -m playwright install chromium   # once
python3 -m http.server 8765 &
AXE=/path/to/axe.min.js python3 tools/browser-check.py              # AXE is optional
```
The script launches the `chrome` channel; change `channel='chrome'` if you use bundled Chromium.

**Deploy.** Merge to `main`. The workflow verifies, then publishes to
`https://ya1-oa.github.io/`. Repository Settings → Pages must have Source = GitHub Actions and
no custom domain configured (see LEDGER.md: this could not be verified from here).
