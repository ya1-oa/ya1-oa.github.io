// Technical case studies: one page per major system, for engineers who want the architecture
// behind the product. Numbers here were measured from the code and test suites (`measured`
// says when). Private projects carry no code; the public excerpts are verbatim and pinned to
// a commit. `diagram` is either a project slug (use that project's diagram) or a diagram.
//
// Edit this file, then run `node tools/build.mjs`.

export const CASES = {
  selah: {
    lede: 'A voice agent that understands a person’s spiritual practice and can act on the app for them, inside a product designed for habit, trust and community.',
    facts: [
      ['Platform', 'React Native and Expo, iOS first'],
      ['Backend', 'Supabase: data, auth, row-level access control'],
      ['Agent', 'Speech in, streamed answers and app actions out'],
      ['Program', 'Eight weeks, two tracks, a daily rhythm']
    ],
    shots: [
      { src: 'landing', alt: 'Selah landing page with the app mark and the headline “A quiet place to grow in faith.”', caption: 'The public site, built for the App Store launch.' },
      { src: 'program', alt: 'The program section listing six parts of the daily rhythm, ending with Hey Selah', caption: 'The daily rhythm the app is built around.' },
      { src: 'phone', alt: 'Selah landing page on a phone', caption: 'On a phone.', phone: true }
    ],
    sections: [
      { h: 'The hard part: a sentence that has to become an action', p: [
        'When someone says “open today’s reading and pray with me”, the app has to hear it, work out which reading is today’s for this person, navigate there and start a guided prayer, quickly enough that it feels like talking to someone. Hey Selah is built for that: speech becomes text, an intent router decides what kind of request it is, and the request takes one of two paths.',
        'Known commands, such as navigation, starting a practice or opening the journal, execute locally on the device with no model round trip. Open questions go to a model with the person’s context: where they are in the program, their track and what they have been reading. Answers stream back as they are generated, and when an answer quotes scripture, retrieval supplies the passage with its citation instead of leaving the model to recall it.'
      ] },
      { h: 'Context is the product', p: [
        'The agent is useful because it knows the program. Onboarding assigns a track and a circle; each day is a reading, a prayer and a task; progress is streaks, milestones and a growth score built on consistency. The agent reads that state to answer “what’s next for me today?” and writes to it when it completes an action on the person’s behalf.'
      ] },
      { h: 'Designing for habit and trust', p: [
        'The product decisions are about behaviour as much as features. A daily task makes each day concrete. Streaks and milestones reward consistency rather than volume. A small circle doing the same week turns accountability into something social. Voice lowers the effort of the next step and doubles as feature discovery: you can ask for something without knowing where it lives.',
        'Trust is designed in from the start, because people bring prayer requests and moments they share nowhere else. Personal content is separated per account by row-level access control, a crisis path routes people to real help before anything else, and account deletion lives inside the app.'
      ] },
      { h: 'The rest of the system', p: [
        'Reading and journaling views, community feeds, subscription infrastructure, animated onboarding, audio for guided practices, and native integration for the microphone and notifications, in one React Native codebase with TypeScript checks, Jest tests and content validation.'
      ] }
    ],
    diagram: 'selah',
    measured: 'Public facts from the Selah site repository (September 2026). The app source is private.',
    private: true
  },

  claimetapp: {
    lede: 'A multi-tenant platform for restoration contractors that turns field evidence into the documentation insurers require, with AI analysis, background processing and integrations that recover on their own.',
    facts: [
      ['History', '2,370 commits on the current platform'],
      ['Code', 'About 298,000 lines of Python, HTML and JavaScript'],
      ['Schema', '321 migrations'],
      ['Tests', '1,549 in the CI suite']
    ],
    shots: [
      { src: 'home', alt: 'Operations launcher listing the workspace modules', caption: 'The operations launcher.' },
      { src: 'claims', alt: 'Claims Manager listing four sample claims with loss type, insurer and document tags', caption: 'Claims Manager. The tags show which document sets each claim carries.' },
      { src: 'customers', alt: 'Customer directory with sample customers and their properties', caption: 'Customers, then properties, then claims: documents and finance hang off that hierarchy.' },
      { src: 'box-calculator', alt: 'Box count screen with its four-step guided tour', caption: 'Pack-out box counts estimated from claim photos, with a guided first run.' }
    ],
    capture: 'Screens show a local copy seeded with fictional claims.',
    sections: [
      { h: 'One canonical record', p: [
        'Every claim has one canonical record: customer, property, loss, rooms, readings, equipment and contents. Insurance reports, schedules of loss and spreadsheets are generated from it rather than edited separately, so they cannot disagree. When the record changes, dependent documents are marked stale and regenerated, and earlier versions are kept for corrections and audit.'
      ] },
      { h: 'Vision that can explain itself', p: [
        'Contents inventories, equipment verification and pack-out estimates come from vision models reading field photographs. Room attribution is its own stage, because a correct detection assigned to the wrong room is still wrong. “Not detected” and “not evaluated” are different states, and every confirmed item links back to the photograph that supports it, which is what lets an estimator trust it and an insurer accept it.',
        'Re-engineering that pipeline took one roughly 190-photo audit from about $9 to $1 in processing cost, by controlling what each model call sees and how much it is asked to produce.'
      ] },
      { h: 'Synchronisation that recovers', p: [
        'Encircle and Microsoft OneDrive each hold part of a claim. Webhook notifications give speed but can be late, duplicated or lost, so a scheduled delta query with a persisted cursor runs alongside them. The sync worker is idempotent by item and version, so either path can deliver the same change without harm.'
      ] },
      { h: 'Many roles, one platform', p: [
        'Field technicians, estimators, quality control and office staff work on the same claims from different views, with organisations separated at the database level. Celery and Redis run document generation, AI analysis and synchronisation in the background so the interface never waits on them. PATCH, the operations agent, works on top of the same task system.'
      ] }
    ],
    diagram: 'claimetapp',
    measured: 'Private repository at commit ce4a1ae; CI suite run on December 13, 2026.',
    private: true
  },

  syntara: {
    lede: 'Infrastructure for AI-assisted software creation: blueprints, model routing, agents with real tools, verification, evidence and rollback on real Git repositories.',
    facts: [
      ['History', '310 commits'],
      ['Code', '57,266 lines of TypeScript and JavaScript in 326 files'],
      ['Tests', '838 in two suites'],
      ['Skills', '568 indexed: 15 built in, 553 from 15 repositories']
    ],
    shots: [
      { src: 'intelligence', alt: 'Execution console: a graph of the steps one task took, with counts for model calls, tokens, tool calls and checks', caption: 'The execution console, drawn from a task’s recorded events: knowledge, structure, synthesis, two evidence passes, then the checkpoint.' },
      { src: 'project', alt: 'Project builder showing a completed task with its timeline, budget, checkpoint and verification summary', caption: 'A finished task: 78 events, 6 model calls, checkpoint bd336a9f and its verification line.' },
      { src: 'history', alt: 'History tab listing the checkpoint commit on top of the project’s first commit', caption: 'Restore never rewrites history: it creates a new commit with the chosen version’s files.' },
      { src: 'models', alt: 'Models screen listing configured providers and routing', caption: 'Hosted and local providers behind one adapter layer, with per-step routing.' },
      { src: 'signals', alt: 'Live signals log streaming task events', caption: 'The live event stream, one line per event.' }
    ],
    capture: 'Captured running a real task with the built-in test provider.',
    sections: [
      { h: 'From idea to blueprint', p: [
        'App Studio starts from a description and produces a structured blueprint: the product’s features, its architecture, its data and a design system. The build then proceeds one milestone at a time, and each milestone is a verified, checkpointed change, so the project is always in a known state.'
      ] },
      { h: 'Model-independent by construction', p: [
        'Every model sits behind the same adapter: hosted APIs with the team’s own keys, or local runtimes such as Ollama, LM Studio and llama.cpp, which Syntara probes and reports on directly. A routing strategy assigns models per step, so planning, implementation, review and repair can each use the model that suits them.'
      ] },
      { h: 'Agents with real tools', p: [
        'Work is divided among agents with distinct responsibilities: requirements, architecture, implementation, evidence and repair. They act on a real Git repository through policy-filtered tools and draw on an index of 568 engineering skills, from accessibility enforcement to secrets detection, selected per task.'
      ] },
      { h: 'Evidence, not claims', p: [
        'Every task ends in verification and a checkpoint commit with an evidence record. Checks that cannot run in the current environment are reported as unsupported, never counted as passes. A test-hygiene suite fails the build on tests without assertions, on unconditional success and on unexplained skips, and test doubles are labelled in the data itself so nothing simulated can pass for real.'
      ] },
      { h: 'Research: many agents, one change', p: [
        'The Confluence work explores coordinating several agents on a single change: how they divide a problem, share context and reconcile their edits.'
      ] }
    ],
    diagram: 'syntara',
    measured: 'Private repository at commit 83d0afe. Screens and test run on December 13, 2026, Node 24.',
    private: true
  },

  'petals-and-peril': {
    lede: 'Game systems engineering on Minecraft and Forge: procedural architecture, biome-aware placement, a single damage pipeline, a quest compiler and an offline renderer.',
    facts: [
      ['Scripts', '158 server scripts, about 47,000 lines'],
      ['Tests', '98 test files'],
      ['Renders', '179 generated views of real builds'],
      ['Platform', 'Minecraft 1.20.1, Forge, KubeJS']
    ],
    shots: [
      { src: 'city', alt: 'Isometric render of a walled city generated from code', caption: 'A walled city generated from the build kit.' },
      { src: 'city-plan', alt: 'Steep overhead render of the same city showing its ring streets', caption: 'The same city from above.' },
      { src: 'village', alt: 'Isometric render of a farming village beside a river', caption: 'A farming village in lowland.' },
      { src: 'estate', alt: 'Isometric render of a walled desert estate', caption: 'A desert estate.' },
      { src: 'sanctuary', alt: 'Isometric render of a stone sanctuary among blossom trees', caption: 'A sanctuary.' },
      { src: 'kit-proof', alt: 'Isometric render of a dark stone gatehouse built from kit pieces', caption: 'A proof build for new kit pieces.' }
    ],
    capture: 'Renders use Minecraft and third-party mod textures. Minecraft is a trademark of Mojang Studios; the pack builds on the SUPERIOR RPG modpack.',
    sections: [
      { h: 'Architecture as code', p: [
        'Every location is produced by a generator that assembles it from a shared kit of building pieces: walls, towers, roofs, streets, interiors. Because nothing is a pasted schematic, a build can be changed in one place and regenerated everywhere, and a test can assert things a schematic never could, such as a sealed room having no way in and a door having a way out.'
      ] },
      { h: 'Placement that reads the land', p: [
        'World generation does not know the game’s geography, so the atlas never assumes a biome. Each site asks for a ranked list of biomes near its planned point and stands in the real biome the search finds; nothing repaints the terrain, no build is left unbuilt, and roads are laid from where each site actually stands. The atlas is unit tested against fake worlds across several seeds.'
      ] },
      { h: 'One damage pipeline', p: [
        'Many mods deal damage in many ways. Every hit resolves through one path: the base amount including the single critical roll, plus additive terms, times every multiplier, clamped, then armour. Follow-up damage such as chains, splashes, bleeds and elemental reactions goes through one engine function that cannot trigger itself, and one shared test decides what counts as an enemy.'
      ] },
      { h: 'Tools that see the build', p: [
        'An offline renderer exports a site’s real plan and draws it as isometric, top-down, silhouette and street-level views without starting the game, and an audit mode reports how every block would be drawn across all sites. Quests compile from source files into the game’s format with permanent keys, and a boot check loads the whole pack in a throwaway world before any deploy.'
      ] },
      { h: 'Rules written by bugs', p: [
        'The project keeps binding engineering rules, each written after a real failure. Zero is a value: a door at x = 0 was once removed by a truthiness check. Commands can fail silently, so every command stays under its limit and is verified. Never read terrain from an unloaded chunk: it reports a false height, and everything built on it follows.'
      ] }
    ],
    measured: 'Private repository at commit c1c00311, read on December 14, 2026.',
    private: true
  },

  taskscribe: {
    lede: 'A polyglot, event-driven pipeline from recorded audio to a delivered checklist: Next.js owns the truth, a stateless Python service does the AI work.',
    facts: [
      ['Web', 'Next.js 15, TypeScript, PostgreSQL'],
      ['AI service', 'FastAPI, arq on Redis, Whisper'],
      ['Contract', 'Schema-constrained extraction, HMAC callbacks'],
      ['Decisions', 'Eight architecture decision records']
    ],
    shots: [
      { src: 'demo', alt: 'TaskScribe: a voice update transcript beside the structured checklist it produced', caption: 'A spoken client update and the prioritised checklist it became.' }
    ],
    sections: [
      { h: 'The pipeline', p: [
        'The browser uploads audio; the web app stores it in object storage, creates a note marked pending and returns at once. The AI service queues the job, transcribes with Whisper and extracts a checklist, then posts the result back to the web app over a callback signed with HMAC-SHA256. The web app verifies the signature, stores the transcript and checklist, and delivers by email and a signed share link. Every step updates a job record, so the interface shows real progress: pending, transcribing, extracting, ready, delivered.'
      ] },
      { h: 'Why two languages', p: [
        'The AI ecosystem is Python and the product surface is TypeScript, and the two halves scale differently: the web tier is spiky and I/O-bound, transcription is long-running and compute-bound. A queue between them means a slow transcription can never starve a web request, and the AI service can scale, fail and retry on its own.'
      ] },
      { h: 'Structured output, not prose', p: [
        '“Summarise this into a checklist” returns prose that changes every call. Extraction is constrained to a schema, a title, a summary and items with content, priority and a due-date hint, and validated before it is accepted, so it lands in typed columns and renders the same way every time.'
      ] },
      { h: 'Failure is a state', p: [
        'Oversized uploads are rejected before storage. Transcription errors retry with backoff up to three times. Invalid model output is re-prompted once, then recorded with the raw output. A bad callback signature is refused and discarded. A bounced email still leaves the share link working.'
      ] }
    ],
    diagram: {
      label: 'Upload returns at once; the work happens behind a queue.',
      text: [
        '  browser ──upload──► web app ──store──► object storage',
        '                         │  note = PENDING',
        '                         └──enqueue──► Redis ──► worker ──► Whisper ──► schema-constrained extraction',
        '                                                               │',
        '  email + share link ◄── deliver ◄── persist ◄── verify HMAC ◄──┘  signed callback'
      ]
    },
    measured: 'Private repository at commit 71da516; README and ARCHITECTURE.md.',
    private: true
  },

  'courier-radar': {
    lede: 'A positioning model for delivery couriers that refuses to learn from things it did not observe.',
    facts: [
      ['History', '514 commits, twelve recorded build passes'],
      ['Code', '2,497 lines in 31 files'],
      ['Tests', '40, with no dependencies'],
      ['Stack', 'JavaScript, MapLibre, Supabase, Vercel']
    ],
    shots: [
      { src: 'history', alt: 'Order history screen', caption: 'Order history.', phone: true },
      { src: 'stats', alt: 'Delivery performance screen with an earnings reconciliation form', caption: 'The platform’s own daily total replaces the captured figure instead of being added to it.', phone: true },
      { src: 'settings', alt: 'Plan screen with the rider speed model and pickup and drop-off overhead', caption: 'The rider’s speed model and stop overhead feed travel-time estimates.', phone: true }
    ],
    sections: [
      { h: 'The rule that shapes the model', p: [
        'The app sees GPS pings and, when the courier shares a screenshot, an offer or a delivery screen. It never sees the courier’s decision directly. So a gap in GPS does not count as waiting, an offer that disappears is unknown rather than declined, and a screenshot can only move an order one step forward.'
      ] },
      { h: 'Twelve passes, written down', p: [
        'The build history is append-only. It starts from an objective, expected dollars per online hour, and grows through a restaurant catalogue, a staging target, an arrival-rate forecast and closed-loop learning: each recommendation is checked later against the offers that actually arrived, scored for calibration, and only then allowed to influence ranking.',
        'The latest pass separates restaurant density from evidence about the delivery platform, so zero observed pickups at a restaurant reads as coverage not yet confirmed rather than a claim that the restaurant is absent.'
      ] }
    ],
    diagram: 'courier-radar',
    code: [
      { file: 'lib-screen.js', from: 23, to: 29, lang: 'js', note: 'Order states only move one step forward. A screenshot that skips a phase is ignored rather than trusted.', text: "// Monotonic states. Screenshots cannot skip prerequisite phases or change closed orders.\nexport function screenTransition(current,observed){\n const rank={observed:0,accepted:1,arrived:2,picked_up:3,delivered:4};\n if(!(current in rank)||!(observed in rank))return null;\n if(rank[observed]!==rank[current]+1)return null;\n return observed;\n}" }
    ],
    measured: 'Public repository at commit 04b3201 (December 5, 2026).',
    repo: 'https://github.com/ya1-oa/courier-radar',
    commit: '04b3201'
  },

  bluewayve: {
    lede: 'A native iOS social app with real-time duo chat, push notifications and admin campaigns timed to the election calendar.',
    facts: [
      ['Code', '29,962 lines of Swift in 85 files'],
      ['Backend', 'Supabase: Realtime, PostgreSQL, 17 tables'],
      ['Delivery', 'Client milestones, November 2025 to March 2026'],
      ['Platform', 'SwiftUI, Swift Concurrency, APNs']
    ],
    shots: [
      { src: 'welcome', alt: 'BlueWayve welcome screen with the wave logo', caption: 'First launch.', phone: true },
      { src: 'onboarding', alt: 'Onboarding card titled Vote Together', caption: 'Onboarding.', phone: true },
      { src: 'duo-home', alt: 'Home screen showing an active duo, days to vote and campaign messages', caption: 'An active duo: days to the election and the campaign messages it has received.', phone: true },
      { src: 'campaigns', alt: 'Admin campaigns list with message sequences', caption: 'Admin campaigns.', phone: true },
      { src: 'schedule', alt: 'Admin schedule settings with automation toggles and job status', caption: 'Automated messages, quiet hours and job status.', phone: true },
      { src: 'monitor', alt: 'Admin monitor tab with live user, duo and capacity counts', caption: 'Live counts straight from the database.', phone: true }
    ],
    capture: 'Development screenshots with test accounts.',
    sections: [
      { h: 'Milestones', p: [
        'Milestone three added the full duo system with invites, SMS and email verification, and user reports and bans. The final milestone added duo creation and campaign messages, with onboarding refined in between so new users see it and returning users go straight home.'
      ] },
      { h: 'Three paths for one message', p: [
        'Each duo has its own Supabase Realtime channel. A message is a row; typing indicators are broadcast events on the same channel, throttled to one every two seconds; push notifications travel a separate path from database triggers through a push queue to APNs. A message can succeed on one path and fail on another, so each is built and debugged on its own.'
      ] },
      { h: 'Campaigns on the election calendar', p: [
        'A scheduler counts the days from when a duo formed to the election, picks a mode from that, normal, condensed inside 30 days, then urgent and last-minute, and orders messages by how many days before the election each one is meant for. The admin console runs exact count queries that fetch headers only, so its numbers are live.'
      ] }
    ],
    diagram: {
      label: 'Three paths for one message. A message can succeed on one path and fail on another.',
      text: [
        '  client ──insert──► messages ──► duo realtime channel ──► partner’s chat',
        '     │',
        '     ├──broadcast──► typing (throttled, 1 per 2 s) ──► partner’s indicator',
        '     │',
        '     └──trigger──► push queue ──► APNs ──► partner’s phone'
      ]
    },
    code: [
      { file: 'BlueWayve/Models/SupabaseManager.swift', from: 328, to: 353, lang: 'swift', note: 'The typing indicator rides the duo’s Realtime channel as a broadcast, throttled to one event every two seconds.', text: "/// Send typing indicator to partner\npublic func sendTypingIndicator() async {\n    guard let duoGroupID = duoGroup?.id,\n          let userID = currentUser?.id,\n          let channel = realtimeChannel else {\n        return\n    }\n\n    // Rate limit: only broadcast every 2 seconds\n    if let lastBroadcast = lastTypingBroadcast,\n       Date().timeIntervalSince(lastBroadcast) < 2.0 {\n        return\n    }\n\n    lastTypingBroadcast = Date()\n\n    // ✅ NO TRY - broadcast() doesn't throw\n    await channel.broadcast(\n        event: \"typing\",\n        message: [\n            \"user_id\": AnyJSON.string(userID),\n            \"is_typing\": AnyJSON.bool(true),\n            \"timestamp\": AnyJSON.string(ISO8601DateFormatter().string(from: Date()))\n        ]\n    )\n}" }
    ],
    measured: 'Repository at commit 30f4b5b.',
    repo: 'https://github.com/ya1-oa/BlueWayve',
    commit: '30f4b5b'
  }
};
