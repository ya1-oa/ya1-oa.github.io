# Implementation ledger

Branch: `meridian`. Date: 2026-12-10. **Update:** the site is now a single-page journey with a docked terminal (see DIRECTION.md); sections below describe the evidence work and still apply. Nothing has been merged to `main` or deployed. Your own
planning notes say to build on a feature branch and wait for review first.

Status key: **Done** means implemented and checked by the evidence named. **Partial** means
implemented with a stated gap. **Open** means not done; the reason is given.

## 1. Audit of the existing repository and deployment

| Finding | Detail |
|---|---|
| Stack | Hand-written static HTML + one CSS file, a small ES-module simulation (`console.mjs`, `simulation.mjs`). No build. |
| Deployment | `.github/workflows/pages.yml` uploads the repo root to GitHub Pages on push to `main`. The last three runs (2026-12-01) succeeded. |
| Live URL | **Not verified.** This environment cannot reach `ya1-oa.github.io`, and the Pages settings API is blocked here. I could not confirm whether a custom domain is configured. |
| Facts preserved | Every factual sentence from `index.html`, `claimetapp.html`, `selah.html`, `bluewayve.html`, `systems.html`, `hall.html`, `archive.html` and the résumé PDF carries over into the manifest, verbatim where possible. |
| URLs preserved | Every existing top-level page keeps its URL. `writing/`, `images/`, the résumé PDF and `s-8c877a32ae39/` are untouched. |
| Legacy `projects/*.html` | 16 unlinked pages from an older portfolio. Several contain **unsourced metrics** (for example Halo Haus “+27% AOV”, Latitude CRM “+18% retention”, MenuLoop “+19% check size”, PulseFrame “+54% watch-through”) and describe concepts as live products. Under the brief's “no fabricated metrics” rule they should not be public. **I did not delete them**, because removing published pages is your decision. Recommendation: delete `projects/` (or at least `halo-haus`, `latitude-crm`, `menuloop`, `pulseframe`). |
| Dead files | `css/index.css` and `js/mainApp.js` are empty; `css/projects.css` and `css/writing.css` load Google Fonts. These are left alone; `writing/` still uses `writing.css`. |

### Evidence gathered for the inventory

| Source | What was checked |
|---|---|
| `ya1-oa/courier-radar` (public) | README read; **test suite run here**: 39/40 pass at `04b3201`. The one failure is the known smoke assertion already described in the old engineering note. See `evidence/courier-radar-tests.txt`. |
| `ya1-oa/syntara` (private) | README and SECURITY.md read at `83d0afe`. Not built or run. |
| `ya1-oa/opportunity-desk` (private) | README read at `1de69be`. |
| `ya1-oa/petals-and-peril` (private) | README and TEST_EVIDENCE.md (dated 2026-10-29) read. Not rerun. |
| Private ClaimetApp client repository | Top-level module structure only. Client confidential; nothing from it is published beyond the existing case study. |
| `ya1-oa/BlueWayve`, `ya1-oa/aesthetify` (public) | READMEs read. |
| `ya1-oa/diaspora-v1` (public) | README: a Bitcoin Core fork. No authored changes are claimed. |
| Private planning documents (supplied 2026-12-10) | Used for status labels, public/private boundaries and the kernel spec. Their private content is excluded (see §4). |

## 2. Requirements

### Creative direction and process

| Requirement | Status | Evidence |
|---|---|---|
| Audit repo and deployment | **Done** (live URL unverified) | §1 |
| Architectural + visual direction document | **Done** | `docs/DIRECTION.md` |
| Design system and foundational interfaces | **Done** | `assets/meridian.css`, `assets/kernel.css` |
| Virtual filesystem + command interpreter | **Done** | `js/kernel/*`; 15 shell tests, 6 VFS tests |
| Original computational artwork | **Done** | `js/art/field.mjs` (text), `js/art/shader.mjs` (WebGL); 7 field tests |
| Case studies from verified evidence | **Done** | 11 case pages + archive; manifest tests |
| Test desktop, mobile, accessibility, failure | **Done** | §3 |
| Complete architecture documentation | **Done** | `docs/ARCHITECTURE.md` |
| Use existing Pages infra, default URL, no paid backend | **Done** in code; **Open** for settings | Workflow kept; you need to confirm the Settings → Pages source and custom-domain state. |

### Professional interface

| Requirement | Status | Where |
|---|---|---|
| Résumé | **Done** | PDF linked first on the home page; accessible `resume.html` generated from the same data |
| Production engineering experience | **Done** | Home → Experience; `archive.html` |
| Technical case studies | **Done** | ClaimetApp, Courier Radar, BlueWayve, Syntara, Selah, The Hall, Opportunity Desk, Petals & Peril, Diaspora Protocol, Aesthetify, Blockchain & trading systems |
| GitHub | **Done** | Header, footer, contact, proofs |
| Contract services | **Done** | Home → Contract services. No prices are published because they are untested proposals. |
| Contact | **Done** | Home → Contact, footer, kernel `contact` |
| Usable without WebGL or the terminal | **Done** | No-JS check; WebGL-disabled check |

### Experimental interface

| Requirement | Status | Notes |
|---|---|---|
| `help ls cd cat tree projects resume research contact launch` | **Done** | Also `pwd open grep services history echo whoami uname clear exit` |
| Functions against a defined virtual filesystem | **Done** | The tree is built from the manifest. `ls /bin` lists the real registry. |
| Not decorative; no fake system activity | **Done** | No boot sequence, uptime, processes or logs. `uname` says plainly what the system is. |
| Research environments / discoverable archives | **Done** | `~/research`, `~/lab`, `launch field`, `launch contour`, `launch asi-console`, `grep` |

### Project inventory

| Project | Included as | Notes |
|---|---|---|
| ClaimetApp | production · inspected · case study | Existing facts plus ideas from your published writing |
| Selah | prototype · reported · case study | Voice-agent scope is marked as reported. Not app-store released. AJ owns the product. |
| Syntara | prototype · inspected · case study | v0.1; its security caveat is stated prominently |
| The Hall | research · public · case study | ASI Console is playable. The 3D engine is stated as not built. |
| Breach Lab | concept · reported | Teaching method only |
| BlueWayve | production · public · case study | Store status not rechecked |
| Diaspora Protocol | research · public · case study | A fork; no authorship claimed |
| Opportunity Desk | prototype · inspected · case study | |
| Courier Radar | prototype · public · case study | Tests run here |
| Aesthetify | historical · public · case study | |
| Petals & Peril | prototype · inspected · case study | Upstream base pack credited |
| Other experiments | Trading Lab, TaskScribe, Blockchain & trading systems | |
| LUCID, CRYSTAL | concept · **unrecovered** | Archived as unknown, not cancelled |
| WILTED, Audrey, Agency, Steamweaver | premise only | No canon names or plot |
| MelaninOS, Akan-OS, TWI-λ | concept · **unrecovered** | **Open:** neither the repositories nor the planning documents describe these. Only the names are shown. Send me a sentence or source for each and it becomes a one-line manifest edit. |

### Interface engineering constraints

| Constraint | Status |
|---|---|
| Progressive enhancement | **Done**: every fact is in static HTML; the artwork is pre-rendered |
| Keyboard access | **Done**: kernel completion and history, keyboard-operable shader, dialog focus handling |
| Mobile layouts | **Done**: 360px checks on every page; stacked ledger; kernel navigator for touch |
| Reduced motion | **Done**: still frame, no transitions; Pause control when animated |
| Performance-conscious graphics | **Done**: 8 fps text field, paused off-screen and in hidden tabs; shader caps DPR at 2 and is loaded only on `launch field` |
| No gradient cards, skill percentages, meaningless animation, fake output, fabricated metrics, compulsory boot, unnecessary dependencies | **Done**: zero runtime and zero npm dependencies; no third-party requests (tested) |

## 3. Test evidence

Raw outputs are in `docs/evidence/`.

| Suite | Result | Command |
|---|---|---|
| Generated pages match manifest | 22 files up to date | `node tools/build.mjs --check` |
| Unit, manifest, site, simulation tests | **54/54 pass** | `node --test tests/*.test.mjs` |
| Browser acceptance + axe-core WCAG 2.2 AA (light and dark) | **50/50 pass** | `AXE=… python3 tools/browser-check.py` |
| Courier Radar (external evidence) | 39/40 (known failure) | `node --test tests/*.test.js` in that repo |

The browser run covers:

- All 20 pages load without errors at 1280px and 360px, with no horizontal overflow.
- axe reports zero violations on every page.
- The no-JS home page has all its content and the artwork.
- Reduced motion produces a still frame.
- The Pause control stops the hero animation.
- Kernel keyboard flow works: completion, history, an XSS attempt stays inert, unknown commands are reported, and the navigator buttons work.
- `launch field` opens WebGL, and Esc restores focus.
- `?run=` deep links work.
- With WebGL disabled, the kernel falls back to text.

Not tested: real iOS Safari or Android devices (Chrome mobile emulation only), and screen
readers (axe is automated, not a substitute for VoiceOver or NVDA). These are worth one
manual pass before you print the URL anywhere.

## 4. What was deliberately left out

The private planning documents contain material that does not belong on a public site, and it is excluded:

- Hiring pipeline, companies and compensation
- Consulting prices and finances
- Personal life
- Studio labels and pseudonyms
- Unreleased internal projects
- Client engagement values
- Unreleased story canon
- Internal build counts

`tests/deny.mjs` fails CI if any listed phrase appears in the manifest, the generated pages or the docs. It stores only hashes, so the list itself stays private.

## 5. Open items for you

1. **Review the `meridian` branch and PR.** Merging to `main` deploys.
2. **Check Settings → Pages.** Source should be "GitHub Actions" and no custom domain should be set. Then open `https://ya1-oa.github.io/` in a private window.
3. **Decide on the legacy `projects/` pages** (§1).
4. **Provide a description for MelaninOS, Akan-OS and TWI-λ**, or remove them.
5. **Confirm the public wording of a few entries:**
   - BlueWayve's "production" stage
   - Selah's voice scope (needs AJ's permission)
   - The archive one-liners for WILTED, Agency and Audrey
6. **Optional:** pin `courier-radar` and this repository on your GitHub profile. Fix the Courier Radar smoke test so its suite passes in full.

## Syntara replay (PS1 / CRT rebuild)

The constellation flight was removed after review: its visuals were decorative. The page now replays one recorded run.

| Item | State | Evidence |
|---|---|---|
| Run data transcribed from Syntara's console and Signals log (design audit, 2026-12-10) | done | `RUN` in data/syntara.mjs; rows with times are verbatim, `console`/`graph` rows are the console header and node captions |
| Run labelled as test-model output on the page, HUD and terminal | done | site.test asserts "test model"; HUD ends `[test model]` |
| HUD numbers match each stop's log (calls 5/6 at Weaver, checks 12/12 at Verify) | done | field.test `totalsAt`; browser check "HUD replays the run at Weaver" |
| `cat run-8a737927.log` in the terminal prints the same log | done | shell.test checks every row; browser check |
| Real sky (HYG, mag ≤ 5) with attribution | done | data/stars.mjs header, assets/fonts/LICENSES.txt for VT323 |
| Scroll onto a file stop sets cwd to its folder (bug found by the browser check) | fixed | js/journey.mjs `setStop` |
| CRT layer on the home page | done | `.crt` overlay, VT323 for paths and prompt |

## Syntara components (second pass)

| Item | State | Evidence |
|---|---|---|
| Planet, moon and stray cubes removed; every object on the page is a Syntara component or the real sky | done | js/art/runscene.mjs |
| Verity drawn as one station with two passes (verify, then review), so it no longer reads as a duplicate | done | field.test asserts LAYOUT.verify === LAYOUT.review; phase titles "Verity, pass 1/2" |
| Weaver shows its 4 recorded model calls in order | done | field.test `weaverCall` |
| 158 considered skills shown as a count (a gauge), not as an invented selection; only the named skill is lit | done | runscene.mjs comments, SKILL_SOURCES |
| Skill library by real source: 15 built-in + 553 from 15 repositories (manifest at 83d0afe) | done | field.test: sources add up to 568 |
| Site text said "12 repositories"; the manifest lists 15 | fixed | data/syntara.mjs |
| Model gateway shows the 9 provider kinds from MODEL_PROVIDERS.md, and the test provider this run used | done | PROVIDERS |
| Browser suite and unit tests | 50/50, 54/54 | docs/evidence |

## Case studies (screenshots and measured results)

Date: 2026-12-13. Four pages under `work/`, one per featured project, generated from `data/cases.mjs`. Each project stop on the journey now shows a strip of its screens and links to the page.

| Project | Screens | Numbers measured here |
|---|---|---|
| Syntara (private) | Fresh local install, one real task in TEST MODE (scripted provider, labelled in the UI) | Full suite at `83d0afe`: 838 tests, 832 pass, 4 fail, 2 skipped. Two failures need a `.git` directory the copy lacked; one passes a Windows path to a Linux path split; one layout check finds 4–6 px of scroll. 310 commits; 57,266 lines in 326 files. |
| ClaimetApp (private) | Local copy on PostgreSQL 16 with four fictional claims | CI test command with `settings_ci` at `ce4a1ae`: 1,549 tests, 1,548 pass; the error is a missing audio decoder in this environment. 2,370 commits; 321 migrations. |
| Courier Radar (public) | Fresh install at 390 × 844; map tiles blocked here, so the map screen is left out | `npm test` at `04b3201`: 39 of 40 pass (known source-text assertion). 514 commits; 12 build passes. |
| BlueWayve (public) | The repository's own development screenshots, test accounts only | 85 Swift files, 29,962 lines, 17 Supabase tables used from the client. No tests beyond the Xcode template. |

Excluded on purpose: any screen showing client names, the claim detail page (it names the contractor and an internal contact), the guides and equipment pages (client file names), and screens left unstyled because CDN assets were blocked here. Private projects carry no code excerpts; the two public excerpts are verbatim and link to the pinned commit, and `tests/cases.test.mjs` checks that each covers exactly the lines it cites.

Corrected while doing this: the BlueWayve entry claimed short video, Deno edge functions, a push queue fed by triggers, and composite and partial indexes. None of that is in the iOS repository, so the copy now states only what the client code shows.
