# Yakir Yaacov — portfolio

One page you travel through. An ASCII contour field re-forms behind it as you scroll, and a terminal docked at the bottom mirrors the page as a filesystem: `cd work/claimetapp` takes you there, scrolling changes the working directory, `next` moves on.

All content lives in [`data/manifest.mjs`](data/manifest.mjs). No dependencies.

```sh
python3 -m http.server 8000      # then open http://localhost:8000
node tools/build.mjs             # regenerate after editing the manifest
node --test tests/*.test.mjs     # tests
```

Docs: [direction](docs/DIRECTION.md) · [architecture](docs/ARCHITECTURE.md) · [ledger](docs/LEDGER.md)
