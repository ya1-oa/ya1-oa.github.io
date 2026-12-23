# Architecture

```
data/manifest.mjs ──► tools/build.mjs ──► index.html (+ articles, 404, redirects)   committed, static
        │
        └──────────► js/kernel/tree.mjs ──► virtual filesystem ──► js/kernel/shell.mjs ──► js/journey.mjs
                                                                     (pure interpreter)     (DOM: field, dock, sync)
js/art/field.mjs   contour field → text (used by the build, the page and the terminal)
js/art/terrain.mjs 3D heightfield rendered to a cell-sized target, then drawn as coloured ASCII glyphs (WebGL2)
js/art/psx.mjs       PS1-style renderer: low-res target, vertex snapping, affine textures, 15-bit dither, CRT pass
js/art/shader.mjs  2D contour field in GLSL (launch field)
```

No runtime server, bundler or npm dependency. GitHub Pages serves the repository root.

## Files

| Path | Role |
|---|---|
| `data/services.mjs` | Service pages and the three steps. Each page is built to `services/<slug>.html`. |
| `data/manifest.mjs` | All content. Projects have a `tier`: `flagship` (full editorial exhibition), `product` (Applications & products, by `group`) or `research`. Also the introduction's disciplines, the lifecycle, capabilities, people, residency and the unnamed research overview. `provenance` notes where each description came from and is not rendered. |
| `data/cases.mjs` | Technical case studies, one page each under `work/`. Private projects carry no code; public excerpts are verbatim and pinned to a commit. |
| `data/articles.mjs` | Preserved article bodies (journal, Courier note, ASI Console). |
| `tools/build.mjs` | Generates `index.html`, the case studies, the articles, `404.html`, redirect pages for old URLs, `sitemap.xml`. `--check` fails on stale output. |
| `assets/meridian.css` | The whole design system. |
| `assets/fonts/` | Self-hosted woff2 files and their OFL licenses. |
| `js/art/psx.mjs` | A small WebGL2 renderer that behaves like 1995 hardware. The scene draws into a target about a quarter of screen resolution; vertices snap to that grid in clip space; textures interpolate affinely (`uv·w / w`); meshes are flat-shaded and Gouraud-lit with distance fog. A CRT pass upscales with nearest filtering, quantises to 5 bits per channel with a 4×4 Bayer dither, and adds scanlines, an aperture-grille mask, a little bloom and a vignette. No curvature, so HTML labels stay aligned. |
| `js/art/terrain.mjs` | The background: a heightfield flown over by a scroll-driven camera, contour bands on the surface, rendered in two passes (scene at one pixel per character cell, then a glyph atlas by brightness). Palette drifts through `THEMES` along the path. Without WebGL2 the page falls back to the text field. |
| `js/journey.mjs` | Animates the field from scroll and pointer, reveals sections, runs the docked terminal, keeps the working directory in sync with the visible stop, opens the launch stage. |
| `js/kernel/vfs.mjs` | Immutable tree, path normalization and resolution, listing, tree drawing. |
| `js/kernel/tree.mjs` | Builds the filesystem from the manifest; every section has an `anchor`. |
| `js/kernel/shell.mjs` | Tokenizer, `;` sequencing, flags, dispatch, history, completion. |
| `js/kernel/commands.mjs` | `help ls cd pwd cat tree projects research resume contact services launch open grep history echo whoami uname next prev clear exit`. |
| `tests/` | `node:test` suites. `deny.mjs` is a hashed privacy tripwire. |
| `tools/browser-check.py` | Playwright acceptance checks plus optional axe-core scan. |

## Contracts

- `shell.exec(line)` returns `{ lines, effects }`. Lines are segments `{ text, tone?, href?, cmd? }`, rendered with `textContent`. Effects are `goto`, `step`, `launch`, `navigate`, `clear`, `close`; commands never touch the DOM.
- Input is capped at 512 characters; pipes and redirection are refused; nothing is evaluated.
- Scroll → filesystem: the section crossing 40–55% of the viewport sets the working directory from its `data-path`.

## Terrain

Pass 1 draws the mesh (220×220, re-centred on the camera so the land is endless) into a texture with one pixel per character cell. Pass 2 reads each cell's pixel, picks a glyph from ` .·:-=+*%#@` by brightness, and tints it. Empty sky cells get a sparse star field. Scroll drives the camera along `cameraAt(s)` and the palette along `themeAt(s)`; the pointer tilts the view.

## Field (text fallback)

For each character cell: sample the field (five drifting Gaussian wells over a three-term interference pattern), take its gradient, and draw a glyph (`- \ | /`, heavier on every fifth level) when the cell lies within half a cell of an iso-line. On the page, `t = 40 + 70·scroll + drift` and the level count oscillates with scroll, so the map re-forms as you move.

## How to

- **Run:** `python3 -m http.server 8000` from the repo root, open http://localhost:8000.
- **Change content:** edit `data/manifest.mjs`, run `node tools/build.mjs`, run `node --test tests/*.test.mjs`, commit both.
- **Feature a project:** give it `tier: 'flagship'`, `points`, `engineering` and `media`. Add an entry to `data/cases.mjs` for a case study.
- **Add a command:** add to `createCommands`, return effects instead of touching the page, add a test.
- **Browser checks:** `python3 -m http.server 8765 &` then `AXE=/path/to/axe.min.js python3 tools/browser-check.py`.
- **Deploy:** merge to `main`; CI verifies, then publishes.

## TRIPLE BLACK (/3blak/)

**Two kinds of page.** The places built as walkable 3D sets (`WALK` in tools/tb-pages.mjs: Central, two stations and their three venues) are 3D console pages (js/tb/app.mjs) on every screen; phones get a thumb stick and a one-row header. Every other place is a flat page: the scene up top, the sections below (tools/tb-flat.mjs, js/tb/world.mjs, js/tb/scene.mjs, assets/tb-flat.css), with a compact phone layout. Every ride inside the network is the 3D subway car: in-page on 3D pages, and js/tb/ride3d.mjs from flat pages; the ride record (`tb-ride`, `car: true`) tells the next page to skip straight to stepping off. To promote a place to 3D, build its set in js/tb/places.mjs and add it to `WALK` in tools/tb-pages.mjs and js/tb/app.mjs. tests/tb.test.mjs fails if any underground link leads nowhere.

An isolated route with its own stylesheet (assets/tb.css) and runtime. It shares only the build with Meridian. It plays like an old detective game: one console screen, a 3D place drawn in ASCII, and five actions (LOOK, TALK, INVESTIGATE, TRAVEL, DOSSIER).

- **Content.**
  - data/tripleblack.mjs holds the public collection: lines, stations, venues (teasers only), the signal, open calls, the archive and the transmissions.
  - data/tb-world.mjs holds what happens in each place: the fictional characters and their dialogue, and the objects you can investigate.
- **3D.** js/tb/engine3d.mjs is a ray caster whose pixels are characters.
  - Geometry: boxes with procedural or textured materials, point lights, a wet floor that reflects, fog.
  - People are billboards that walk in depth. Live canvas textures carry the boards, screens and title sequences.
  - Every cell becomes a colour block plus a character, either by brightness or an outline where objects meet.
  - Cell size adapts to keep the frame rate.
- **Places.** js/tb/places.mjs builds every station (platform, pit, train, lamps, wall installations) and every venue room. Textures are cut from the reference boards by tools/tb-textures.py into 3blak/tex/.
- **Console.** js/tb/app.mjs runs the console: picking and hover labels, name tags, dialogue, panel views (notices, archive cards, the stack machine, ciphers, the terminal, the radio, the game, the art system, title sequences), and the dossier.
- **Travel.** Travel never leaves the page: js/tb/transit.mjs `ride()` closes the doors, runs the tunnel, loads the next place during the tunnel and opens the doors onto it. Walking into a venue uses `walkIn()`. The homepage door uses the cross-page `depart()`/`arrive()`.
- **Text version.** Every page carries the place as plain text for screen readers, search engines and anyone without JavaScript, behind the TEXT switch.
- **Storage.** Only localStorage is used: the pass and the game's best score.
