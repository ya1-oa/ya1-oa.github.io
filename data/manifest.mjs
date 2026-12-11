// Meridian manifest — the single source of truth for every public claim on this site.
//
// Rules (enforced by tests/manifest.test.mjs):
//   * every project has a `stage` from STAGES and an `evidence` level from EVIDENCE;
//   * every non-`unrecovered` project names at least one source or an evidence note;
//   * strings are plain text. Markup is never interpreted; links live in `sources`.
//   * nothing from private planning documents that is marked private, financial,
//     personal, pseudonymous or unreleased canon belongs here.
//
// Edit this file, then run `node tools/build.mjs` to regenerate the static pages.

export const SITE = {
  name: 'Yakir Yaacov',
  role: 'Senior Software Engineer',
  location: 'Los Angeles',
  origin: 'https://ya1-oa.github.io',
  email: 'galaxielsaga@gmail.com',
  github: 'https://github.com/ya1-oa',
  resumePdf: 'Yakir-Yaacov-Resume.pdf',
  // Date the evidence in this file was last reviewed. Shown in the footer and `uname`.
  reviewed: '2026-12-10',
  version: '1.0.0',
  intro: 'I write the consensus code, the production backend and the interface on top of it, and I can show my work for each.',
  lead: 'Ten years of shipped software. On a Layer-1 founding team I wrote C++ peer networking and chain reorganization and Rust cryptography and serialization. I built and ran a commercial Python trading system for paying subscribers. Today I lead ClaimetApp, a Django and PostgreSQL platform where vision models turn field photographs into insurance documentation. The contour map on this page is drawn from first principles: a scalar field, its gradient and a glyph chosen per cell.',
  since: 'Production software since 2016, from client web delivery to commercial Python systems and application engineering.'
};

export const STAGES = {
  production: 'Used by a client or real users.',
  prototype: 'Implemented and runnable; not released as a product.',
  research: 'Exploration whose output is understanding or a lab, not a product.',
  concept: 'Named and described; no verified implementation milestone.',
  creative: 'Writing, worldbuilding or design work rather than software.',
  historical: 'Past work, described from the résumé record.'
};

export const EVIDENCE = {
  public: 'Anyone can open the source or use the artifact.',
  inspected: 'A private source was read for this site on the date shown. Not published.',
  reported: 'From my own records. Not rerun or independently checked for this site.',
  unrecovered: 'Only the name is on record. Details will be added when the original notes are recovered.'
};

export const EXPERIENCE = [
  {
    org: 'All Phase Consulting',
    title: 'Senior Software Engineer II',
    period: '2020–Present',
    points: [
      'Lead engineering for ClaimetApp, a production platform that turns field evidence into insurance documentation. Own Django services, PostgreSQL access controls, asynchronous jobs, and production releases.',
      'Built integrations with Encircle and Microsoft Graph/OneDrive, including OAuth, webhook processing, and periodic reconciliation.',
      'Built Claude-powered photo and document workflows. Reduced processing cost from about $9 to $1 for one roughly 190-photo audit.'
    ]
  },
  {
    org: 'Secretariat',
    title: 'Founding Engineer, Python Systems',
    period: '2017–2021',
    points: [
      'Built and operated a commercial Python trading automation system serving hundreds of paying subscribers. Owned on-chain data integrations, licensing, deployments, and production support.'
    ]
  },
  {
    org: 'Confidential Layer-1 Startup',
    title: 'Core Blockchain Engineer, Founding Team',
    period: '2018–2019 (concurrent)',
    points: [
      'Co-designed consensus with the founding team through a public multi-node testnet. Implemented C++ peer networking, validation, and chain reorganization, plus Rust serialization and cryptography modules.'
    ]
  },
  {
    org: 'Image It Inc.',
    title: 'Web Developer',
    period: 'Started 2016',
    points: [
      'Worked on the web delivery team building and maintaining production websites for clients. Handled website updates, feature changes, integrations, and releases.',
      'Developed PHP/Laravel applications and internal tools, integrated REST APIs, and supported multi-site deployments.'
    ]
  }
];

export const SKILLS = ['React', 'TypeScript', 'JavaScript', 'Python', 'Django', 'FastAPI', 'Node.js', 'PostgreSQL', 'Redis', 'Celery', 'Docker', 'SwiftUI', 'Supabase', 'REST', 'GraphQL', 'Microsoft Graph', 'Wix/Velo', 'C++', 'Rust'];

export const SERVICES = [
  {
    slug: 'audit',
    title: 'Workflow reliability audit',
    body: 'A bounded diagnostic of one handoff, such as field photos and notes becoming a review-ready report. I map where work is repeated or silently lost, and you get a written fix plan with an implementation quote.'
  },
  {
    slug: 'pilot',
    title: 'One-workflow pilot',
    body: 'A fixed-scope build of one report, integration or automation, with written inputs and outputs, acceptance examples, a human review step and a handoff. Hosting, new scope and support are quoted separately.'
  },
  {
    slug: 'integration',
    title: 'Integration and AI pipeline engineering',
    body: 'Python, Django, FastAPI and TypeScript work on webhooks with reconciliation, Microsoft Graph and third-party APIs, and LLM or vision workflows where cost, uncertainty and review are designed in from the start.'
  }
];

export const WRITING = [
  { title: 'Building Vision Audits That Can Explain Their Work', href: 'writing/reliable-vision-audits.html', topic: 'AI systems', date: '2026-08' },
  { title: 'Token Budgets Are an Architecture Decision', href: 'writing/token-budgets-are-architecture.html', topic: 'LLM operations', date: '2026-08' },
  { title: 'Documents Are Data Products', href: 'writing/documents-are-data-products.html', topic: 'Workflow design', date: '2026-08' },
  { title: 'Start with a simulation you can replay', href: 'journal.html', topic: 'The Hall', date: '2026' },
  { title: 'An absent offer is not a decline', href: 'courier-evidence.html', topic: 'Courier Radar', date: '2026' }
];

// ---------------------------------------------------------------------------
// Engineering work. `page: true` generates `<slug>.html`.
// ---------------------------------------------------------------------------
export const PROJECTS = [
  {
    slug: 'claimetapp',
    title: 'ClaimetApp',
    featured: 1,
    page: true,
    stage: 'production',
    evidence: 'inspected',
    evidenceNote: 'Private client repository; module structure read on 2026-12-10. Client confidential: no code, data or screens are published.',
    period: '2020–Present',
    role: 'Lead engineer: architecture, development and production operations',
    domain: 'Claims operations',
    summary: 'I lead architecture, development and production operations for a multi-tenant platform that turns field evidence into insurance documentation.',
    stack: ['Django', 'PostgreSQL row-level security', 'Celery', 'Redis', 'Encircle', 'Microsoft Graph / OneDrive', 'Claude Vision'],
    sections: [
      { h: 'What I built', p: ['Django services, PostgreSQL row-level security, Celery/Redis workers, and integrations with Encircle and Microsoft Graph. Claude Vision workflows support contents inventories, equipment verification and pack-out estimates.'] },
      { h: 'Production tradeoff', p: ['Webhook notifications can arrive late or more than once. I paired OneDrive notifications with periodic delta reconciliation so synchronization can recover independently of notification delivery.'] },
      { h: 'Evidence that can explain itself', p: ['Room attribution is treated as its own pipeline: a photograph matched to the wrong room makes even a correct detection wrong. “Not detected” and “not evaluated” are kept as different states, and every confirmed item points back to the photograph that supports it.', 'Generated PDFs and spreadsheets read from one canonical claim record, so a change to the claim marks dependent documents stale instead of letting them disagree.'] },
      { h: 'Measured result', p: ['One roughly 190-photo audit went from approximately $9 to $1 in processing cost. This is a single batch comparison. The technical write-up explains the Python changes.'] }
    ],
    diagram: {
      label: 'Two independent paths keep OneDrive in sync: notifications for speed, scheduled delta reconciliation for correctness.',
      text: [
        '  OneDrive ──webhook (late, duplicated, or missing)──┐',
        '      │                                              ▼',
        '      │                                     ┌──────────────────┐',
        '      └──── scheduled delta query ────────► │  sync worker     │──► claim record',
        '            (cursor persisted)               │  idempotent by   │      (canonical)',
        '                                             │  item + version  │         │',
        '                                             └──────────────────┘         ▼',
        '                                                               reports marked stale',
        '                                                               → regenerated'
      ]
    },
    sources: [
      { kind: 'article', label: 'Cost breakdown: the Python behind the audit change', href: 'https://www.linkedin.com/pulse/i-cut-my-ai-photo-audit-cost-889-heres-python-behind-yakir-yaacov-8e22c/' },
      { kind: 'page', label: 'Building Vision Audits That Can Explain Their Work', href: 'writing/reliable-vision-audits.html' },
      { kind: 'page', label: 'Documents Are Data Products', href: 'writing/documents-are-data-products.html' },
      { kind: 'page', label: 'Token Budgets Are an Architecture Decision', href: 'writing/token-budgets-are-architecture.html' }
    ],
    limits: ['Private client system: there is no public demo or source.', 'The cost figure is one batch comparison, not an average across audits.']
  },
  {
    slug: 'courier-radar',
    title: 'Courier Radar',
    featured: 2,
    page: true,
    stage: 'prototype',
    evidence: 'public',
    evidenceNote: 'Test suite run for this site on 2026-12-10 at commit 04b3201 (Node 22): 39 of 40 tests pass. The failing test is the known smoke assertion described below.',
    period: '2026',
    role: 'Independent: design, implementation and tests',
    domain: 'Location-aware decision support',
    summary: 'A location-aware planning tool that helps a delivery courier assess where to spend the next idle interval, without treating missing observations as decisions.',
    stack: ['JavaScript (ES modules)', 'Node test runner', 'Vercel functions', 'Supabase', 'MapLibre', 'PWA'],
    sections: [
      { h: 'The problem', p: ['Courier Radar estimates where a delivery courier might spend their next idle interval. The app can observe a location or an on-screen offer, but an observation gap does not tell it what the courier decided.'] },
      { h: 'How it treats incomplete data', p: ['The dispatch model separates active delivery time from waiting time. A gap in GPS observations does not count as waiting. When an offer disappears from the screen, the recorded state depends on what was observed. Treating those gaps as observed waiting would inflate the model’s confidence in an area where it has less evidence.'] },
      { h: 'What the tests check', p: ['The dispatch suite covers time blocks, GPS gaps and delivery transitions. Further suites cover offer parsing, screen inspection and review logic. Run them with `npm test`; there are no runtime dependencies.'] },
      { h: 'Open issue', p: ['A source-level smoke assertion expects an expired event in the capture handler, and the handler does not contain that literal. The next change should define the behavior at the event boundary and replay a synthetic screen sequence to test the data contract, instead of matching source text.'] }
    ],
    diagram: {
      label: 'Observation states. Only observed transitions change what the model believes about a decision.',
      text: [
        '  offer seen ──► offer accepted ──► active delivery ──► idle (observed)',
        '      │                                                   ▲',
        '      ├──► offer gone, outcome observed ──► recorded       │',
        '      └──► offer gone, outcome unseen ──► UNKNOWN          │',
        '                                         (not a decline)  │',
        '  GPS gap ──────────────────────────────► excluded ───────┘',
        '                                         (not waiting)'
      ]
    },
    sources: [
      { kind: 'repo', label: 'ya1-oa/courier-radar', href: 'https://github.com/ya1-oa/courier-radar' },
      { kind: 'page', label: 'Engineering note: An absent offer is not a decline', href: 'courier-evidence.html' }
    ],
    limits: ['A personal decision tool, not a dispatch product. Live routes and earnings are never published.', 'One known failing smoke test (see Open issue).']
  },
  {
    slug: 'bluewayve',
    title: 'BlueWayve',
    featured: 3,
    page: true,
    stage: 'production',
    evidence: 'public',
    evidenceNote: 'iOS source and test targets are in a public repository. App Store availability was not rechecked for this site.',
    period: null,
    role: 'iOS and backend engineering',
    domain: 'Mobile social platform',
    summary: 'I shipped a SwiftUI and Supabase social app with real-time chat, short video and push notifications.',
    stack: ['SwiftUI', 'Swift Concurrency', 'Supabase', 'PostgreSQL', 'Deno edge functions'],
    sections: [
      { h: 'Product', p: ['A social iOS app built around civic participation: people pair up with a friend and stay connected, with real-time chat, short video and push notifications.'] },
      { h: 'Backend work', p: ['PostgreSQL row-level security controls access to records. Composite and partial indexes support access patterns. Database triggers feed a push queue handled by Deno edge functions.'] },
      { h: 'Walkthrough', p: ['Trace message persistence, real-time delivery and push notification as separate paths. Explain how to investigate a message that appears in chat but never generates a push.'] }
    ],
    diagram: {
      label: 'Three paths for one message. A message can succeed on one path and fail on another.',
      text: [
        '  client ──insert──► messages (RLS) ──► realtime channel ──► other client',
        '                         │',
        '                         └─trigger─► push_queue ──► edge function ──► APNs',
        '',
        '  "In chat but no push" → message row exists, realtime ok, inspect push_queue + function logs'
      ]
    },
    sources: [
      { kind: 'repo', label: 'ya1-oa/BlueWayve', href: 'https://github.com/ya1-oa/BlueWayve' },
      { kind: 'site', label: 'bluewayve.com', href: 'https://bluewayve.com/' }
    ],
    limits: ['Store listing and current release status not rechecked here.']
  },
  {
    slug: 'syntara',
    title: 'Syntara',
    page: true,
    stage: 'prototype',
    evidence: 'inspected',
    evidenceNote: 'Private repository; README and SECURITY.md read on 2026-12-10 at commit 83d0afe. No tests were rerun for this site.',
    period: '2026',
    role: 'Independent: architecture and implementation',
    domain: 'Agentic software engineering',
    summary: 'A self-hostable, model-independent software engineering platform. You describe a change; it plans, edits a real Git repository through policy-filtered tools, runs verification and checkpoints the evidence.',
    stack: ['TypeScript on Node.js 24', 'Vite web client', 'Git', 'Docker', 'Ollama / LM Studio / hosted APIs'],
    sections: [
      { h: 'The loop', p: ['A developer connects a model, imports a repository, describes one scoped change and reviews the plan. Syntara edits the repository through policy-filtered tools, runs real verification, checkpoints the result and shows the evidence, with a preview and an explicit rollback point.'] },
      { h: 'Model independence', p: ['Any model can drive it: a hosted API with your own key, or a local runtime such as Ollama or LM Studio. A routing strategy can assign a lighter or heavier model to each step (planning, implementation, review, debugging) from a pool across providers.'] },
      { h: 'Security posture, stated plainly', p: ['Version 0.1 is intended for a single trusted team on one machine or private network. It runs model-generated commands constrained by policy, not by a sandbox, so it must not be exposed as an open service. Public multi-tenant execution is blocked until a container-isolation milestone.', 'Within that boundary: scrypt password hashes, rate-limited sign-in, hashed session tokens, CSRF headers bound to the session, a setup token for first-run ownership, and role checks on every workspace handler.'] }
    ],
    diagram: {
      label: 'One change, end to end.',
      text: [
        '  describe ──► plan ──► review plan ──► edit repo (policy-filtered tools)',
        '                                              │',
        '        rollback ◄── checkpoint ◄── verify (tests, typecheck) ◄─┘',
        '                         │',
        '                         └──► evidence ledger + preview'
      ]
    },
    sources: [],
    limits: ['Early (v0.1) and private. Much of the roadmap is not built.', 'Not safe for untrusted users: policy filters are not a sandbox.']
  },
  {
    slug: 'selah',
    title: 'Selah',
    page: true,
    stage: 'prototype',
    evidence: 'reported',
    evidenceNote: 'Team project. Described from my records with the product owner’s scope; not an app-store release.',
    period: null,
    role: 'Contributing engineer on AJ’s app',
    domain: 'Mobile engineering, conversational and voice features',
    summary: 'I work on AJ’s Selah app, an Expo and Supabase product for Bible reading, study, and guided practice.',
    stack: ['React Native', 'Expo Router', 'TypeScript', 'Supabase', 'Jest', 'Deno'],
    sections: [
      { h: 'Product surface', p: ['The work spans onboarding, reading plans, journaling, community, reminders and subscriptions. The reported scope also includes a voice agent for guided practice.'] },
      { h: 'Engineering surface', p: ['The project uses React Native, Expo Router, TypeScript and Supabase. Its package scripts include TypeScript checks, Jest tests, Deno validation and content validation.'] },
      { h: 'Walkthrough', p: ['Trace how onboarding moves from a user response to saved progress, then discuss what needs to persist locally, what belongs in Supabase, and how to test recovery.'] }
    ],
    sources: [],
    limits: ['In development; not released to app stores.', 'The product belongs to AJ; source and screens are not published.']
  },
  {
    slug: 'hall',
    title: 'The Hall',
    page: true,
    stage: 'research',
    evidence: 'public',
    evidenceNote: 'ASI Console is playable on this site. Larger engine work is in private design records and is reported only.',
    period: '2026',
    role: 'Independent research',
    domain: 'Interactive educational institution and spatial engine',
    summary: 'The Hall is my research platform for persistent AI systems, including memory, tool use, evaluation, and embodied interaction.',
    stack: ['JavaScript modules', 'Deterministic simulation'],
    sections: [
      { h: 'Current prototype', p: ['ASI Console is a playable, deterministic browser simulation. You have five turns to balance model evaluation, oversight, and research capacity.'] },
      { h: 'Research question', p: ['How can a system expose what it remembers, what it can change, and what evidence supports a decision before it takes action?'] },
      { h: 'Where it is going', p: ['The long-horizon design is a school with earned standing: rooms open when a visitor demonstrates something, and the visual world is a projection of recorded capability rather than a reward for time spent. Private design records describe rooms with capability gates and in-browser test execution; they are reported, not shown. The walkable 3D world is not built.'] },
      { h: 'Next experiment', p: ['Give each memory entry provenance, record tool requests in an event log, and replay identical scenarios to measure which decisions change when evidence changes.'] }
    ],
    sources: [
      { kind: 'page', label: 'Play ASI Console', href: 'console.html' },
      { kind: 'page', label: 'Engineering journal: Start with a simulation you can replay', href: 'journal.html' }
    ],
    limits: ['ASI Console is a bounded five-turn simulation, not the 3D engine.']
  },
  {
    slug: 'opportunity-desk',
    title: 'Opportunity Desk',
    page: true,
    stage: 'prototype',
    evidence: 'inspected',
    evidenceNote: 'Private repository; README read on 2026-12-10 at commit 1de69be.',
    period: '2026',
    role: 'Independent: design and implementation',
    domain: 'Career acquisition and proposal pipeline',
    summary: 'A private, single-user review and proposal pipeline. It is a reviewable MVP, deliberately not an auto-submitting bot.',
    stack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL (PGlite locally)', 'PWA'],
    sections: [
      { h: 'Honest pipeline states', p: ['Opportunities move through review, prepare, confirmed submission, viewed or responded, interview and won or lost. The first time each milestone happens is recorded once and never rewritten, and preparing a draft never counts as submitting it.'] },
      { h: 'Statistics that admit uncertainty', p: ['Conversion is reported per submission cohort with Wilson 95% intervals, alongside a rolling 28-day response rate, so a handful of submissions cannot masquerade as a trend. Unknown fields stay unknown instead of being defaulted.'] },
      { h: 'Integration safety', p: ['OAuth uses the authorization-code flow with PKCE and state; tokens are encrypted with AES-GCM. Notifications go through an outbox with a retry limit and provider idempotency, and contain a link to the private dashboard rather than cached content. It never sends outreach and does not call the proposal-submission API.'] }
    ],
    sources: [],
    limits: ['Single-user and private; demo data is fictional.', 'Live marketplace access is gated and was not demonstrated for this site.']
  },
  {
    slug: 'petals-and-peril',
    title: 'Petals & Peril',
    page: true,
    stage: 'prototype',
    evidence: 'inspected',
    evidenceNote: 'Private repository; README and test log read on 2026-12-10. Test results are from the project’s log dated 2026-10-29 and were not rerun.',
    period: '2026',
    role: 'Independent: design, scripting and tooling',
    domain: 'Procedural worldbuilding and game systems',
    summary: 'A co-op fantasy RPG modpack for Minecraft 1.20.1 on Forge, built for two players, extending the SUPERIOR RPG base pack with a story campaign and systems generated from code.',
    stack: ['KubeJS', 'JavaScript', 'Node.js tooling', 'Minecraft Forge 1.20.1'],
    sections: [
      { h: 'Places built by code', p: ['No site is a pasted schematic. Locations are assembled by code from a shared kit of building pieces, and a world atlas places each one in a biome that fits it.'] },
      { h: 'Systems', p: ['Quests are generated from source files. Enemy level is derived from distance, story progress and time, never from the player’s own level. Combat resolves through a single reaction formula fed by relic sets, gems, armor and skill trees.'] },
      { h: 'Verification harness', p: ['A dry-run validator checks the opening chapter’s generated commands and quest keys before they reach a world, and Node unit suites cover reaction decisions, class resources, stagger, flight endurance and relic-set thresholds. In-game checks are logged with screenshots per test world.'] }
    ],
    sources: [],
    limits: ['Private. Built on third-party mods, which are credited upstream; only cleared assets would ever be distributed.', 'Preview and unit checks are not full runtime coverage.']
  },
  {
    slug: 'diaspora',
    title: 'Diaspora Protocol',
    page: true,
    stage: 'research',
    evidence: 'public',
    evidenceNote: 'Public repository, a fork of Bitcoin Core. Authored changes have not yet been isolated, so none are claimed.',
    period: null,
    role: 'Independent research',
    domain: 'Distributed systems and cryptography',
    summary: 'A distributed-systems and cryptography research lab built on a fork of Bitcoin Core.',
    stack: ['C++', 'Bitcoin Core', 'CMake'],
    sections: [
      { h: 'What it is', p: ['A working fork of Bitcoin Core used as a laboratory for consensus, peer networking and cryptographic primitives: a mature, adversarially tested codebase to read, run and modify, rather than a toy chain.'] },
      { h: 'Attribution first', p: ['Nearly all of the code in the repository is upstream Bitcoin Core and is not my work. Until my own changes are separated and documented, this entry claims the research direction only. My earlier production protocol work is described under Blockchain & trading systems.'] }
    ],
    sources: [
      { kind: 'repo', label: 'ya1-oa/diaspora-v1 (fork of Bitcoin Core)', href: 'https://github.com/ya1-oa/diaspora-v1' },
      { kind: 'page', label: 'Blockchain & trading systems', href: 'systems.html' }
    ],
    limits: ['No authored diff is claimed yet.']
  },
  {
    slug: 'aesthetify',
    title: 'Aesthetify',
    page: true,
    stage: 'historical',
    evidence: 'public',
    evidenceNote: 'Public repository. Delivery of Aesthetify and Lantereal is from the résumé record.',
    period: null,
    role: 'Storefront engineering',
    domain: 'Commerce engineering',
    summary: 'A React and TypeScript storefront built with Shopify Hydrogen, one of two headless Shopify deliveries alongside Lantereal.',
    stack: ['Shopify Hydrogen (Remix)', 'React', 'TypeScript', 'GraphQL Storefront API', 'Sanity CMS', 'Tailwind'],
    sections: [
      { h: 'Architecture', p: ['Shopify is the source of truth for products and collections; Sanity is the source of truth for editorial content, and product pages are enhanced with content managed there. The repository documents deployment to a Linux VPS behind Nginx with GitHub Actions.'] }
    ],
    sources: [{ kind: 'repo', label: 'ya1-oa/aesthetify', href: 'https://github.com/ya1-oa/aesthetify' }],
    limits: ['Parts of the README are framework starter prose. Lantereal has no public source.']
  },
  {
    slug: 'systems',
    title: 'Blockchain & trading systems',
    page: true,
    stage: 'historical',
    evidence: 'reported',
    evidenceNote: 'From the résumé record. The Layer-1 employer and code are confidential.',
    period: '2017–2021',
    role: 'Founding engineer (both)',
    domain: 'C++, Rust & Python',
    summary: 'I helped take a Layer-1 protocol from design to a public multi-node testnet and separately built and operated a commercial Python trading platform.',
    stack: ['C++', 'Rust', 'Python', 'Nuitka', 'Alchemy RPC'],
    sections: [
      { h: 'Layer-1 protocol', p: ['On the founding engineering team, I worked on consensus design and implemented C++ peer networking, block validation, mempool, synchronization and reorganization logic. My Rust work included cryptography, deterministic serialization, key management and monitoring.'] },
      { h: 'Secretariat', p: ['I owned architecture, deployment and licensing for a Python trading automation product used by paying subscribers. The engine integrated on-chain data through Alchemy RPC and used Nuitka for compiled distribution.'] },
      { h: 'Walkthrough', p: ['Explain how competing heads trigger a chain reorganization, which state needs rollback, and where deterministic encoding matters. For Secretariat, trace what happens when upstream data goes stale.'] }
    ],
    sources: [],
    limits: ['Operating history, not a claim about trading returns.']
  },
  {
    slug: 'trading-lab',
    title: 'The Trading Lab',
    stage: 'historical',
    evidence: 'reported',
    evidenceNote: 'From the résumé record.',
    period: null,
    role: 'Full-stack engineering',
    domain: 'Trading education',
    summary: 'React/TypeScript training workflows for paper trading, order entry, positions, P&L, and trade journaling, backed by Node.js and Redis.',
    stack: ['React', 'TypeScript', 'Node.js', 'Redis'],
    sources: [],
    limits: ['No current public demo.']
  },
  {
    slug: 'breach-lab',
    title: 'Breach Lab',
    stage: 'concept',
    evidence: 'reported',
    evidenceNote: 'A teaching method I have designed; no public lab is released yet.',
    period: null,
    role: 'Curriculum design',
    domain: 'Technical education',
    summary: 'A learning method for programming and defensive security built on staged independence: Study, Type, Assemble, Generate, Extend, Defend, with fewer hints at each stage and delayed recall before a room counts as passed.',
    stack: ['Curriculum', 'Rubrics'],
    sources: [],
    limits: ['A method, not yet a validated instrument. The first free lab has not shipped.']
  },
  {
    slug: 'taskscribe',
    title: 'TaskScribe',
    stage: 'prototype',
    evidence: 'reported',
    evidenceNote: 'Private repository; described from my records.',
    period: null,
    role: 'Independent',
    domain: 'Voice-to-task pipeline',
    summary: 'A voice-to-checklist prototype: audio notes are transcribed and turned into structured tasks, with a web app that owns the database and a stateless Python worker sharing one typed contract.',
    stack: ['Next.js', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Redis'],
    sources: [],
    limits: ['Private prototype.']
  }
];

// ---------------------------------------------------------------------------
// Research and creative archive. Premise-level only: unreleased canon stays private.
// ---------------------------------------------------------------------------
export const ARCHIVE = [
  { slug: 'lucid', title: 'LUCID', stage: 'concept', evidence: 'unrecovered', domain: 'Game', summary: 'A standalone game, distinct from CRYSTAL. The original notes, loop and platform have not been recovered into this record. Archived as unknown, not cancelled.' },
  { slug: 'crystal', title: 'CRYSTAL', stage: 'concept', evidence: 'unrecovered', domain: 'Game', summary: 'A standalone game, distinct from LUCID. Its mechanics and story have not been recovered into this record, and an earlier target date does not establish a launch. Archived as unknown, not cancelled.' },
  { slug: 'wilted', title: 'WILTED', stage: 'concept', evidence: 'reported', domain: 'Narrative game', summary: 'A narrative game about layered realities, with stealth and traversal at its core. Earlier canon has been recovered privately and is being preserved before any redesign.' },
  { slug: 'audrey', title: 'Audrey', stage: 'creative', evidence: 'reported', domain: 'Fiction', summary: 'A novel. The first book is drafted (self-reported); a full second draft comes before publication or any adaptation.' },
  { slug: 'agency', title: 'Agency', stage: 'concept', evidence: 'reported', domain: 'Apparel and play', summary: 'A motorsport-inspired apparel line paired with a proposed alternate-reality game. Nothing is produced yet; the first proof would be a single prototype piece.' },
  { slug: 'steamweaver', title: 'Steamweaver', stage: 'research', evidence: 'reported', domain: 'Educational RPG', summary: 'An educational RPG built around a small glyph language that players read and write. A playable commission exists inside The Hall prototype; a standalone game is a larger scope.' },
  { slug: 'melaninos', title: 'MelaninOS', stage: 'concept', evidence: 'unrecovered', domain: 'Operating-system concept', summary: 'Named in the archive. No design record was available when this site was built; the entry holds the name until one is.' },
  { slug: 'akan-os', title: 'Akan-OS', stage: 'concept', evidence: 'unrecovered', domain: 'Operating-system concept', summary: 'Named in the archive. No design record was available when this site was built; the entry holds the name until one is.' },
  { slug: 'twi-lambda', title: 'TWI-λ', stage: 'concept', evidence: 'unrecovered', domain: 'Language concept', summary: 'Named in the archive. No design record was available when this site was built; the entry holds the name until one is.' }
];
