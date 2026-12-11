# Meridian — Yakir Yaacov’s engineering portfolio

A static portfolio with two entrances over one source of truth:

- **The plain site** ([index.html](index.html)): résumé, three proofs, an engineering ledger
  labelled by stage and evidence, case studies, services and contact. It works without
  JavaScript.
- **The kernel** ([kernel.html](kernel.html)): an opt-in workstation with a virtual filesystem
  and a command interpreter (`help`, `ls`, `cd`, `cat`, `tree`, `projects`, `research`,
  `resume`, `contact`, `launch`…), plus an original contour-field artwork in text and WebGL.

Every fact on both lives in [`data/manifest.mjs`](data/manifest.mjs).

- [Résumé PDF](Yakir-Yaacov-Resume.pdf) · [Work archive](archive.html) · [Research archive](research.html)
- [Courier Radar source](https://github.com/ya1-oa/courier-radar) · [Aesthetify source](https://github.com/ya1-oa/aesthetify)

## Run, build, test

Requires Node 20 or newer and no installed packages.

```sh
python3 -m http.server 8765         # serve the repo root → http://127.0.0.1:8765/
node tools/build.mjs                # regenerate pages after editing data/manifest.mjs
node tools/build.mjs --check        # CI: fail if generated pages are stale
node --test tests/*.test.mjs        # unit, manifest-policy and site tests
python3 tools/browser-check.py      # optional Playwright acceptance checks (see docs)
```

## Documentation

- [docs/DIRECTION.md](docs/DIRECTION.md) — architectural and visual direction
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how it works and how to extend it
- [docs/LEDGER.md](docs/LEDGER.md) — implementation ledger, test evidence, open items
