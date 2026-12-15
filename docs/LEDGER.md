# Ledger

Working notes for the site's owner. The site is generated from `data/manifest.mjs` and `data/cases.mjs` by `tools/build.mjs`; this file records where its facts come from. It is not linked from the site.

## Structure

The homepage is read by ordinary scrolling: introduction, selected work, applications and products, advanced systems and research, what I can build, people and collaborations, experience, laboratory and writing, contact. The terminal, the contour field and the Syntara replay are optional layers. Each major system has a case study under `work/`.

## Sources

| Project | Source |
|---|---|
| Selah | Public site repository (landing, privacy, deletion pages) and the owner's product brief. The app repository was not opened. |
| ClaimetApp, PATCH | Private client repository: README, module structure, the agent module README; CI suite run on 2026-12-13 (1,549 tests). Screens from a local copy seeded with fictional claims. |
| Syntara | Private repository at `83d0afe`: README, SECURITY.md, TESTING.md; full suite (838 tests) and one test-mode task run on 2026-12-13. |
| Petals & Peril | Private repository at `c1c00311`: README, design docs, renderer; renders from `handoffs/art/renders` with their caption bands cropped. |
| TaskScribe | Private repository at `71da516`: README, ARCHITECTURE.md. Screenshot from the existing site images. |
| Courier Radar | Public repository at `04b3201`: README, BUILD_HISTORY.md, test suite. |
| BlueWayve | Public repository at `30f4b5b` and its development screenshots; backend description from the owner's record. |
| Opportunity Desk | Private repository README. No screens published. |
| Web3 membership | Public `web3-referral-system` README. |
| Commerce | Public `aesthetify` repository; storefront screenshot from the existing site images. |
| Secretariat, Layer-1, Trading Lab | Résumé record. The Layer-1 employer and code are confidential. |
| The Hall, Breach Lab, Steamweaver, residency projects | Owner's records and brief. ASI Console is playable on the site. |
| Unnamed research initiative | Vision only, by the owner's instruction: no names, mechanisms or specifications. |

## Privacy rules

- Collaborators are described by role, not by name.
- Private repositories get screenshots of sample data and prose, never code.
- Creative and narrative projects, and their titles, are not published.
- The unnamed research initiative is never named or linked to any repository.
- `tests/deny.mjs` is a hashed tripwire over every generated page, the data files and this file.

## Checks

`npm test` (unit and privacy tests), `node tools/build.mjs --check`, and `tools/browser-check.py` for rendered desktop and phone layouts.

## TRIPLE BLACK
- Twelve stations on five lines. Guild and Studio were left out on purpose: no invented members, and no creative IP.
- The archive holds only documented history. Every entry links to an outside reference.
- The network invites people by email and lists no members, chapters or testimonials.
- Never disclosed or named here: the confidential infrastructure research, and the creative titles.
