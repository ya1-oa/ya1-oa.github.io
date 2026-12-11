# Architecture

```
data/manifest.mjs ──► tools/build.mjs ──► index.html (+ articles, 404, redirects)   committed, static
        │
        └──────────► js/kernel/tree.mjs ──► virtual filesystem ──► js/kernel/shell.mjs ──► js/journey.mjs
                                                                     (pure interpreter)     (DOM: field, dock, sync)
js/art/field.mjs   contour field → text (used by the build, the page and the terminal)
js/art/terrain.mjs 3D heightfield rendered to a cell-sized target, then drawn as coloured ASCII glyphs (WebGL2)
js/art/shader.mjs  2D contour field in GLSL (launch field)
```

No runtime server, bundler or npm dependency. GitHub Pages serves the repository root.

## Files

| Path | Role |
|---|---|
| `data/manifest.mjs` | All content. `featured` projects (with `highlights`) become stops; the rest appear in the lab (`line`). `provenance` notes where each description was verified and is not rendered. Archive entries with `hidden: true` stay unpublished. |
| `data/articles.mjs` | Preserved article bodies (journal, Courier note, ASI Console). |
| `tools/build.mjs` | Generates `index.html`, the articles, `404.html`, redirect pages for old URLs, `sitemap.xml`. `--check` fails on stale output. |
| `assets/meridian.css` | The whole design system. |
| `assets/fonts/` | Self-hosted woff2 files and their OFL licenses. |
| `data/syntara.mjs` | Syntara architecture, condensed from that repository's docs. Rendered as `syntara.html` and `~/work/syntara/architecture/`. |
| `js/art/terrain.mjs` | The background: a heightfield flown over by a scroll-driven camera, contour bands on the surface, rendered in two passes (scene at one pixel per character cell, then a glyph atlas by brightness). Palette drifts through `THEMES` along the path. Without WebGL2 the page falls back to the text field. |
| `js/journey.mjs` | Animates the field from scroll and pointer, reveals stops, runs the docked terminal, keeps the working directory in sync with the visible stop, opens the launch stage. |
| `js/kernel/vfs.mjs` | Immutable tree, path normalization and resolution, listing, tree drawing. |
| `js/kernel/tree.mjs` | Builds the filesystem from the manifest; every stop has an `anchor`. |
| `js/kernel/shell.mjs` | Tokenizer, `;` sequencing, flags, dispatch, history, completion. |
| `js/kernel/commands.mjs` | `help ls cd pwd cat tree projects research resume contact services launch open grep history echo whoami uname next prev clear exit`. |
| `tests/` | `node:test` suites. `deny.mjs` is a hashed privacy tripwire. |
| `tools/browser-check.py` | Playwright acceptance checks plus optional axe-core scan. |

## Contracts

- `shell.exec(line)` returns `{ lines, effects }`. Lines are segments `{ text, tone?, href?, cmd? }`, rendered with `textContent`. Effects are `goto`, `step`, `launch`, `navigate`, `clear`, `close`; commands never touch the DOM.
- Input is capped at 512 characters; pipes and redirection are refused; nothing is evaluated.
- Scroll → filesystem: the stop crossing 40–55% of the viewport sets the working directory from its `data-path`.

## Terrain

Pass 1 draws the mesh (220×220, re-centred on the camera so the land is endless) into a texture with one pixel per character cell. Pass 2 reads each cell's pixel, picks a glyph from ` .·:-=+*%#@` by brightness, and tints it. Empty sky cells get a sparse star field. Scroll drives the camera along `cameraAt(s)` and the palette along `themeAt(s)`; the pointer tilts the view.

## Field (text fallback)

For each character cell: sample the field (five drifting Gaussian wells over a three-term interference pattern), take its gradient, and draw a glyph (`- \ | /`, heavier on every fifth level) when the cell lies within half a cell of an iso-line. On the page, `t = 40 + 70·scroll + drift` and the level count oscillates with scroll, so the map re-forms as you move.

## How to

- **Run:** `python3 -m http.server 8000` from the repo root, open http://localhost:8000.
- **Change content:** edit `data/manifest.mjs`, run `node tools/build.mjs`, run `node --test tests/*.test.mjs`, commit both.
- **Feature a project:** give it `featured: n` and three `highlights`. It becomes a stop, a route entry and `~/work/<slug>/`.
- **Add a command:** add to `createCommands`, return effects instead of touching the page, add a test.
- **Browser checks:** `python3 -m http.server 8765 &` then `AXE=/path/to/axe.min.js python3 tools/browser-check.py`.
- **Deploy:** merge to `main`; CI verifies, then publishes.
