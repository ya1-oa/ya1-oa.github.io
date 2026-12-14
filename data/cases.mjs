// Case studies: screenshots and measured results for four featured projects.
//
// Every number here was measured, not estimated. `measured` says where and when. Private
// projects (Syntara, ClaimetApp) get screenshots and prose only, never code. Screenshots use
// sample data: a fresh test-mode Syntara install, a ClaimetApp database seeded with fictional
// claims, a fresh Courier Radar install, and BlueWayve's own development screenshots.
//
// Edit this file, then run `node tools/build.mjs`.

export const CASES = {
  syntara: {
    lede: 'You describe one change. Syntara plans it, edits a real Git repository through policy-filtered tools, runs the checks it can run, says which ones it could not, and checkpoints the result.',
    capture: 'Captured on December 13, 2026 from a fresh local install, running one real task in TEST MODE. The test provider is a scripted stand-in for a language model, and the interface labels every result it produces. No hosted model was called.',
    facts: [
      ['History', '310 commits, Nov 28 to Dec 6, 2026'],
      ['Code', '57,266 lines of TypeScript and JavaScript in 326 files, imported skills excluded'],
      ['Tests', '838 in two suites: 832 pass, 4 fail, 2 skipped'],
      ['Skills', '568 indexed: 15 built in, 553 from 15 repositories']
    ],
    shots: [
      { src: 'intelligence', alt: 'Execution console: a graph of the steps one task took, with counts for model calls, tokens, tool calls and checks', caption: 'The execution console for the captured task, drawn from its recorded events: Quill (knowledge), Axiom (structure), Weaver (synthesis), two Verity (evidence) passes, then the checkpoint. Mend (repair) was skipped because nothing failed.' },
      { src: 'project', alt: 'Project builder screen showing a completed test-mode task with its timeline, budget, checkpoint and verification summary', caption: 'The task as the builder shows it: 78 events, 6 model calls (7,018 tokens in, 376 out), checkpoint bd336a9f, and the verification line "6 passed · 1 unsupported · 6 not applicable".' },
      { src: 'history', alt: 'History tab listing two commits: the initial commit and the checkpoint created by the task', caption: 'The checkpoint is an ordinary Git commit (bd336a9f) on top of the project’s first commit. Restore never rewrites history: it makes a new commit with the chosen version’s files.' },
      { src: 'models', alt: 'Models screen listing configured providers and routing', caption: 'Models and routing. It probes Ollama, LM Studio and llama.cpp on this machine and reports the exact connection error for each one that is not running. The only connection here is the labelled test mode.' },
      { src: 'signals', alt: 'Live signals log streaming task events', caption: 'The live signal log the run produced, one line per event.' }
    ],
    sections: [
      { h: 'What the run shows', p: [
        'Of the 13 checks attached to this task, 6 ran and passed, 6 did not apply to a static site, and 1 needed a browser that was not installed. The builder reports that last one as unsupported instead of counting it as a pass. That rule is written down in the repository: capabilities Syntara cannot execute are reported, never simulated.',
        'Four skills were selected for the task (accessibility enforcement, regression prevention, design review and secrets detection), out of an index of 568.'
      ] },
      { h: 'Tests that cannot quietly pass', p: [
        'A hygiene test scans both suites on every run. It fails on a test with no assertion, on unconditional success such as `|| true` or an empty `catch`, and on a skipped test without a stated reason. Each of those guards was checked by planting a violating file and watching the suite fail.',
        'Test doubles are labelled in the data, not only in the docs. Every result from the test provider carries `live: false`, usage records store it, and the interface shows a TEST MODE badge, which you can see in the screenshots above.'
      ] },
      { h: 'The four failures', p: [
        'I ran the full suite on a copy of the repository: 838 tests in about 15 minutes. Two failures came from my copy having no `.git` directory, which those tests read. One is a test that hands a Windows path to a check that splits paths the Linux way, so it only passes on Windows. The fourth is a layout check that found the main area scrolling by 4 to 6 pixels at 1440 × 900 and 1280 × 720 in this environment.'
      ] },
      { h: 'Found while capturing', p: [
        'The two screens disagree about the same run. The builder reports 6 passed, 1 unsupported and 6 not applicable; the execution console totals all 13 as passing. The builder has it right, and the console’s count is the next fix.'
      ] },
      { h: 'Known limits', p: [
        'Version 0.1 is for one trusted team on one machine or private network. Model-generated commands are constrained by policy, not by a sandbox, so it must not be exposed as an open service. The test provider is on by default; the deployment guide turns it off and the preflight check warns on production installs.'
      ] }
    ],
    evidence: [
      ['git rev-list --count HEAD', '310'],
      ['npm test', 'ℹ tests 838\nℹ suites 206\nℹ pass 832\nℹ fail 4\nℹ skipped 2']
    ],
    measured: 'Repository at commit 83d0afe (December 6, 2026). Screens and test run on December 13, 2026, Node 24.',
    noCode: 'Private repository: screenshots and description only.'
  },

  claimetapp: {
    lede: 'A multi-tenant platform for water mitigation contractors: customers, claims, field readings, equipment, and the insurance paperwork that has to agree with all of them.',
    capture: 'Captured on December 13, 2026 from a local copy running against PostgreSQL 16, seeded with four fictional claims (Sample Owner A to D on Example Street). No client data, names or documents appear in these screens.',
    facts: [
      ['History', '2,370 commits, July 2025 to December 2026'],
      ['Code', 'About 298,000 lines of Python, HTML and JavaScript in 1,066 files, migrations and vendored files excluded'],
      ['Schema', '321 migrations'],
      ['Tests', '1,549 in the CI suite: 1,548 pass']
    ],
    shots: [
      { src: 'home', alt: 'Operations launcher listing the workspace modules', caption: 'The operations launcher: photo audits, box counts, claims, customers, scope checklists, leases, email and spreadsheet tools.' },
      { src: 'claims', alt: 'Claims Manager listing four sample claims with loss type, insurer and document tags', caption: 'Claims Manager with the four sample claims. The tags show which document sets (MIT, PPR) each claim carries.' },
      { src: 'customers', alt: 'Customer directory with four sample customers and their properties', caption: 'Customers come first: person, then properties, then claims, so documents and finance stay attached to that hierarchy.' },
      { src: 'box-calculator', alt: 'Box count screen with its four-step guided tour dialog open', caption: 'Pack-out box counts estimated from the claim’s Encircle photos, with a four-step tour on first use: find claims, generate, watch progress room by room, export.' }
    ],
    sections: [
      { h: 'What I measured', p: [
        'I ran the exact test command the project’s CI runs, with the CI settings module: 1,549 tests in 349 seconds. 1,548 passed. The one error is an audio transcription test that needs a media decoding library I left out of this environment, not a fault in the code under test.',
        'A clean migration from an empty PostgreSQL database stops on two tables that an earlier migration already creates. I faked those two migrations to finish the setup. The CI suite avoids this because it runs on SQLite; it is listed as a fix below.'
      ] },
      { h: 'Decisions that show in the screens', p: [
        'Synchronization with OneDrive pairs webhook notifications with scheduled delta reconciliation, so it recovers when a notification is late, duplicated or missing.',
        'Room attribution is its own pipeline, because a photograph matched to the wrong room makes even a correct detection wrong. “Not detected” and “not evaluated” are different states, and every confirmed item points back to the photograph that supports it.',
        'One roughly 190-photo audit went from about $9 to $1 in processing cost. That is a single batch comparison, explained in the linked write-up.'
      ] },
      { h: 'Next', p: [
        'Make the two duplicate-table migrations safe to run on an empty database, so a new environment can be built without faking anything.'
      ] }
    ],
    evidence: [
      ['python manage.py test … --settings=mitigation_app.settings_ci', 'Ran 1549 tests in 349.246s\nFAILED (errors=1)   # 1,548 pass; the error is a missing audio decoder in this environment']
    ],
    measured: 'Private repository at commit ce4a1ae (December 5, 2026). Screens and test run on December 13, 2026, Python 3.13.',
    noCode: 'Private client system: screenshots of sample data and description only.'
  },

  'courier-radar': {
    lede: 'A phone app that helps a delivery courier decide where to wait next. The hard part is not the map. It is refusing to learn from things the app did not actually see.',
    capture: 'Captured on December 13, 2026 from a fresh install at phone size (390 × 844) with no trips recorded. Map tiles could not load in the capture environment, so the map screen is left out.',
    facts: [
      ['History', '514 commits, September 19 to December 5, 2026'],
      ['Build passes', '12, each recorded in BUILD_HISTORY.md'],
      ['Code', '2,497 lines in 31 files'],
      ['Tests', '40 with no dependencies: 39 pass']
    ],
    shots: [
      { src: 'onboard', alt: 'First onboarding card, with the bottom navigation bar drawn over the card’s button', caption: 'First launch at 390 × 844. The bottom navigation sits on top of the onboarding card and covers its Continue button: the bug described below.', phone: true },
      { src: 'history', alt: 'Order history screen with no completed deliveries and no captured offers', caption: 'Order history before any trips. It stays empty rather than filling the space with sample numbers.', phone: true },
      { src: 'stats', alt: 'Delivery performance screen with zero totals and an earnings reconciliation form', caption: 'Stats with nothing recorded. The reconciliation card takes the platform’s own daily total, which replaces the captured figure instead of being added to it.', phone: true },
      { src: 'settings', alt: 'Plan screen with the rider speed model and pickup and drop-off overhead', caption: 'Plan settings: the rider’s speed model and the minutes of pickup and drop-off overhead that are added to route time.', phone: true }
    ],
    sections: [
      { h: 'The rule that shapes the model', p: [
        'The app sees GPS pings and, when the courier shares a screenshot, an offer or a delivery screen. It never sees the courier’s decision directly. So a gap in GPS does not count as waiting, an offer that disappears is unknown rather than declined, and a screenshot can only move an order one step forward.'
      ] },
      { h: 'Twelve passes, written down', p: [
        'The build history is append-only. It starts with an objective (expected dollars per online hour, at least 80% utilization) and grows through a restaurant catalog, a staging target, an arrival-rate forecast and, in v5, closed-loop learning: each recommendation is checked later against the offers that actually arrived, scored for calibration, and only then allowed to influence ranking.',
        'The latest pass separates restaurant density from evidence about the delivery platform. Zero observed pickups at a restaurant is shown as “coverage unconfirmed”, not as a claim that the restaurant is absent.'
      ] },
      { h: 'The failing test', p: [
        'One test checks the capture handler by matching its source text against a regular expression. The handler changed and the string no longer matches. The fix is to replay a synthetic screen sequence and test the behavior instead of the text.'
      ] },
      { h: 'Found while capturing', p: [
        'At 390 × 844 the bottom navigation covers the onboarding sheet’s Continue button, so a tap lands on the navigation instead. That is a real bug on a common phone size.'
      ] }
    ],
    code: [
      { file: 'lib-screen.js', from: 23, to: 29, lang: 'js', note: 'Order states only move one step forward. A screenshot that skips a phase is ignored rather than trusted.', text: `// Monotonic states. Screenshots cannot skip prerequisite phases or change closed orders.
export function screenTransition(current,observed){
 const rank={observed:0,accepted:1,arrived:2,picked_up:3,delivered:4};
 if(!(current in rank)||!(observed in rank))return null;
 if(rank[observed]!==rank[current]+1)return null;
 return observed;
}` }
    ],
    evidence: [
      ['npm test', '# tests 40\n# pass 39\n# fail 1\nnot ok 40 - screen lifecycle remains an inferred observation; unseen offers are not user declines']
    ],
    measured: 'Public repository at commit 04b3201 (December 5, 2026). Tests run on December 13, 2026, Node 22.',
    repo: 'https://github.com/ya1-oa/courier-radar',
    commit: '04b3201'
  },

  bluewayve: {
    lede: 'An iOS app that pairs people into voting duos: a shared chat, an Election Day countdown, and admin-run message campaigns that reach every duo.',
    capture: 'These are the project’s own simulator screenshots, taken during development with test accounts. The app needs an iPhone and its Supabase backend, so it was not rerun for this page.',
    facts: [
      ['History', '5 commits, November 2025 to June 2026'],
      ['Code', '29,962 lines of Swift in 85 files'],
      ['Backend', '17 Supabase tables used from the client'],
      ['Tests', 'None beyond the Xcode template']
    ],
    shots: [
      { src: 'welcome', alt: 'Welcome screen with the BlueWayve wave logo', caption: 'First launch.', phone: true },
      { src: 'onboarding', alt: 'Onboarding card titled Vote Together', caption: 'Onboarding: vote together, stay connected, celebrate together, then terms and registration.', phone: true },
      { src: 'duo-home', alt: 'Home screen showing an active duo, days to vote and campaign messages', caption: 'Home with an active duo: days to the election and the campaign messages that duo has received.', phone: true },
      { src: 'campaigns', alt: 'Admin campaigns list with three-message sequences', caption: 'Admin campaigns: message sequences in draft or active.', phone: true },
      { src: 'schedule', alt: 'Admin schedule settings with automation toggles and job status', caption: 'Scheduling: automated messages, quiet hours, and the status of the message and email jobs.', phone: true },
      { src: 'monitor', alt: 'Admin monitor tab with live user, duo and capacity counts', caption: 'The monitor tab counts rows in Supabase directly, so on the development database it shows three users and one duo.', phone: true }
    ],
    sections: [
      { h: 'What the milestones delivered', p: [
        'Milestone 3 (February 2026) added the full duo system with invites, SMS and email verification, and user reports and bans. The final milestone (March 2026) added duo creation and campaign messages. Onboarding was fixed in between so new users see it and returning users go straight home.'
      ] },
      { h: 'How the client talks to the backend', p: [
        'Each duo has a Supabase Realtime channel. Messages are rows; typing indicators are broadcast events on the same channel, rate-limited to one every two seconds so a fast typist does not flood it. Bans, reports, blocks, invites, scheduled duo messages and account deletion each have their own table, 17 in all.',
        'Campaign messages go through a scheduler. It counts the days from when the duo formed to the election, picks a mode from that (normal, condensed inside 30 days, then urgent and last-minute) and orders messages by how many days before the election each one is meant for.',
        'The monitor tab runs exact count queries that fetch headers only, no rows, so the numbers it shows are whatever the database holds.'
      ] },
      { h: 'What is missing', p: [
        'There are no tests beyond Xcode’s template, and the database schema, policies and server functions are not in this repository, so I make no claims about them here.'
      ] }
    ],
    code: [
      { file: 'BlueWayve/Models/SupabaseManager.swift', from: 328, to: 353, lang: 'swift', note: 'The typing indicator rides the duo’s Realtime channel as a broadcast, throttled to one event every two seconds.', text: "/// Send typing indicator to partner\npublic func sendTypingIndicator() async {\n    guard let duoGroupID = duoGroup?.id,\n          let userID = currentUser?.id,\n          let channel = realtimeChannel else {\n        return\n    }\n\n    // Rate limit: only broadcast every 2 seconds\n    if let lastBroadcast = lastTypingBroadcast,\n       Date().timeIntervalSince(lastBroadcast) < 2.0 {\n        return\n    }\n\n    lastTypingBroadcast = Date()\n\n    // ✅ NO TRY - broadcast() doesn't throw\n    await channel.broadcast(\n        event: \"typing\",\n        message: [\n            \"user_id\": AnyJSON.string(userID),\n            \"is_typing\": AnyJSON.bool(true),\n            \"timestamp\": AnyJSON.string(ISO8601DateFormatter().string(from: Date()))\n        ]\n    )\n}" }
    ],
    evidence: [
      ['git log --format="%cs %s"', '2026-03-11 Final milestone commit, all discussed features, duo creation, campaign messages\n2026-02-15 Fixed Content View and AppState Manager, New users see onboarding returning see home page\n2026-02-06 Milestone 3 final feature stretch, full duo sytem with invites, fully integrated sms and email verification. full report and ban system.\n2025-11-26 Initial Commit']
    ],
    measured: 'Repository at commit 30f4b5b. Code counted on December 13, 2026.',
    repo: 'https://github.com/ya1-oa/BlueWayve',
    commit: '30f4b5b'
  }
};
