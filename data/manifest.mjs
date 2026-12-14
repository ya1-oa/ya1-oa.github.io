// Meridian manifest: the single source of truth for the homepage, the case studies and the
// terminal. Everything in this file is public: it is served with the site.
//
// Projects come in three tiers. `flagship` gets a full editorial exhibition on the homepage,
// `product` appears in Applications & Commercial Products, `research` in Advanced Systems &
// Research. Media paths are `images/work/<slug>/<src>.webp` unless `src` contains a slash.
// `provenance` records where each description came from; it is for the owner and is never
// rendered on the page.
//
// Edit this file, then run `node tools/build.mjs`.

export const SITE = {
  name: 'Yakir Yaacov',
  role: 'Senior Software Engineer & Creative Technologist',
  location: 'Los Angeles',
  origin: 'https://ya1-oa.github.io',
  email: 'galaxielsaga@gmail.com',
  github: 'https://github.com/ya1-oa',
  resumePdf: 'Yakir-Yaacov-Resume.pdf',
  version: '2.0.0',
  intro: 'I engineer intelligent systems, ambitious products and new digital experiences.',
  lead: 'My work spans artificial intelligence, enterprise automation, mobile applications, distributed systems and computational research. I bring engineering and design together to turn complex ideas into technology people use.',
  since: 'Shipping production software since 2016.',
  updated: 'December 2026'
};

// The disciplines in the introduction, each tied to the work that shows it.
export const DISCIPLINES = [
  { name: 'AI and agentic systems', work: ['syntara', 'patch', 'selah'] },
  { name: 'Full-stack product development', work: ['taskscribe', 'opportunity-desk'] },
  { name: 'Enterprise software', work: ['claimetapp'] },
  { name: 'Mobile engineering', work: ['selah', 'bluewayve'] },
  { name: 'Product and interface design', work: ['selah', 'courier-radar'] },
  { name: 'Distributed systems', work: ['layer-1'] },
  { name: 'Blockchain infrastructure', work: ['layer-1', 'web3-membership'] },
  { name: 'Cryptography', work: ['layer-1'] },
  { name: 'Commercial software', work: ['secretariat'] },
  { name: 'Game systems and procedural generation', work: ['petals-and-peril'] },
  { name: 'Human-computer interaction', work: ['selah', 'courier-radar'] },
  { name: 'Computational research', work: ['hall', 'residency'] }
];

export const EXPERIENCE = [
  {
    org: 'All Phase Consulting',
    title: 'Senior Software Engineer II',
    period: '2020–Present',
    points: [
      'Lead engineer for ClaimetApp, the platform that turns field evidence into insurance documentation. I own the architecture, the integrations, the AI workflows and production operations.',
      'Built the Encircle and Microsoft Graph/OneDrive integrations: OAuth, webhook processing and scheduled reconciliation.',
      'Built Claude-powered photo and document workflows and cut processing cost for a roughly 190-photo audit from about $9 to $1.'
    ]
  },
  {
    org: 'Selah',
    title: 'Engineer, mobile and AI features',
    period: '2026–Present (concurrent)',
    points: [
      'Engineering the Selah discipleship app with its founder: the Hey Selah voice agent, mobile product features, and the public site and App Store pages.'
    ]
  },
  {
    org: 'Secretariat',
    title: 'Founding Engineer, Python Systems',
    period: '2017–2021',
    points: [
      'Built and operated a commercial Python trading automation system serving hundreds of paying subscribers. Owned on-chain data integrations, licensing, distribution, deployments and production support.'
    ]
  },
  {
    org: 'Layer-1 blockchain startup',
    title: 'Core Blockchain Engineer, Founding Team',
    period: '2018–2019 (concurrent)',
    points: [
      'Co-designed consensus with the founding team through a public multi-node testnet. Implemented C++ peer networking, validation and chain reorganization, and Rust serialization and cryptography modules.'
    ]
  },
  {
    org: 'Image It Inc.',
    title: 'Web Developer',
    period: 'From 2016',
    points: [
      'Built and maintained production client websites on the web delivery team: PHP/Laravel applications, internal tools, REST integrations and multi-site deployments.'
    ]
  }
];

export const SKILLS = [
  'Python', 'TypeScript', 'JavaScript', 'Swift', 'C++', 'Rust', 'Solidity',
  'Django', 'FastAPI', 'Next.js', 'React', 'React Native', 'Expo', 'SwiftUI', 'Node.js',
  'PostgreSQL', 'Redis', 'Celery', 'Supabase', 'Docker',
  'Claude and OpenAI APIs', 'Whisper', 'Microsoft Graph', 'Shopify Hydrogen', 'WebGL'
];

// What I can build: the life of a product, each stage tied to work that shows it.
export const LIFECYCLE = [
  { stage: 'Idea', body: 'Find the real problem and the person who has it.', work: ['courier-radar', 'taskscribe'] },
  { stage: 'Product vision', body: 'Decide what the product is, who it serves and what it must never do.', work: ['selah', 'syntara'] },
  { stage: 'Experience design', body: 'Onboarding, flows and interfaces people understand on first use.', work: ['selah', 'bluewayve'] },
  { stage: 'Architecture', body: 'Data, services and boundaries that hold up as the product grows.', work: ['claimetapp', 'taskscribe'] },
  { stage: 'Engineering', body: 'Web, mobile, backend, systems code and the tests behind them.', work: ['claimetapp', 'layer-1'] },
  { stage: 'Intelligence', body: 'Models, agents and voice wired into real product actions.', work: ['syntara', 'patch', 'selah'] },
  { stage: 'Deployment', body: 'Releases, infrastructure, app stores and distribution.', work: ['claimetapp', 'secretariat'] },
  { stage: 'Commercial operation', body: 'Subscriptions, licensing, support and the next version.', work: ['secretariat', 'claimetapp'] }
];

export const CAPABILITIES = [
  { title: 'AI products and agents', body: 'Assistants and agents that take real actions inside a product: tool use, retrieval, voice, structured extraction and the review steps that keep them trustworthy.' },
  { title: 'Mobile applications', body: 'Native SwiftUI and React Native apps with real-time features, push notifications, subscriptions and App Store delivery.' },
  { title: 'SaaS and enterprise platforms', body: 'Multi-tenant web platforms with secure data separation, background processing, document generation, dashboards and role-based workflows.' },
  { title: 'Integrations and automation', body: 'OAuth, webhooks with reconciliation, Microsoft Graph, Encircle, Shopify and payment providers, connected so data stays consistent across systems.' },
  { title: 'Commerce and brand experiences', body: 'Headless storefronts and commercial sites with product catalogs, content management and fast, responsive interfaces.' },
  { title: 'Systems and infrastructure', body: 'C++ and Rust systems code, distributed networks, cryptography, and the deployment and monitoring that keep production running.' }
];

export const SERVICES = [
  { slug: 'product', title: 'Build a product with you', body: 'From the first conversation to a working release: product definition, design, architecture, engineering and launch, for web, mobile or both.' },
  { slug: 'ai', title: 'Put AI to work in your product', body: 'Agents, assistants, vision and document pipelines that connect to your data and your workflows, with cost and review designed in.' },
  { slug: 'integration', title: 'Connect and automate your operations', body: 'Integrations, background workflows and reporting that remove repeated manual work and keep every system in agreement.' }
];

export const WRITING = [
  { title: 'Building Vision Audits That Can Explain Their Work', href: 'writing/reliable-vision-audits.html', topic: 'AI systems', date: '2026-08' },
  { title: 'Token Budgets Are an Architecture Decision', href: 'writing/token-budgets-are-architecture.html', topic: 'LLM operations', date: '2026-08' },
  { title: 'Documents Are Data Products', href: 'writing/documents-are-data-products.html', topic: 'Workflow design', date: '2026-08' },
  { title: 'Start with a simulation you can replay', href: 'journal.html', topic: 'The Hall', date: '2026' },
  { title: 'An absent offer is not a decline', href: 'courier-evidence.html', topic: 'Courier Radar', date: '2026' }
];

// People & Collaborations. Collaborators are described by role, not by name.
export const PEOPLE = [
  {
    with: 'A founder building a discipleship app',
    work: 'selah',
    title: 'From a founder’s vision to an App Store product',
    body: 'Selah started as one founder’s picture of an eight-week journey that people take together. My part is turning that picture into software: the Hey Selah voice agent, the product features around it, and the public site and policy pages the App Store requires. The work runs on weekly product decisions, made together.'
  },
  {
    with: 'A restoration and insurance consulting firm, since 2020',
    work: 'claimetapp',
    title: 'Six years building the system a business runs on',
    body: 'I work directly with the firm’s owner, its estimators and its field crews. They describe what slows a claim down; I turn it into a module, ship it, watch it in use and refine it. ClaimetApp grew out of that loop into the platform the office runs on today.'
  },
  {
    with: 'A Layer-1 founding team',
    work: 'layer-1',
    title: 'Designing consensus with a founding team',
    body: 'A small group of engineers designing a network from first principles. Consensus decisions were argued out together and then had to hold up on a public, multi-node testnet, where every node had to agree.'
  },
  {
    with: 'Founders and paying subscribers',
    work: 'secretariat',
    title: 'Software people paid for, every month',
    body: 'Secretariat had customers from the start. That meant licensing, distribution, upgrades and support, and learning what operating a product means once someone pays for it.'
  },
  {
    with: 'Client product teams',
    work: 'bluewayve',
    title: 'Milestones a client can hold me to',
    body: 'BlueWayve was delivered in milestones agreed with the client: duo invites, verification, moderation, then campaigns. Each delivery was something the client could open on a phone and use.'
  },
  {
    with: 'Brands selling online',
    work: 'commerce',
    title: 'Storefronts that carry a brand',
    body: 'For commerce clients the measure is simple: the store has to look like the brand and sell. I build the storefront, the catalog and the content tools the brand team uses after launch.'
  }
];

// Engineering residency: one question per project.
export const RESIDENCY = [
  { title: 'Chronoscope', field: 'Temporal civic information', q: 'How should a city’s public information be read when what matters is how it changed over time?' },
  { title: 'Wireglass', field: 'Network observability', q: 'What does it take to see what a network is actually doing, as it happens?' },
  { title: 'Faultline', field: 'Distributed-system resilience', q: 'Where do distributed systems break, and how do you design them to recover on their own?' },
  { title: 'Evidence Atlas', field: 'Evidence-grounded AI', q: 'How can an AI answer be tied back to the evidence that supports it?' },
  { title: 'Seal', field: 'Software integrity', q: 'How do you prove that the software running is the software that was built?' },
  { title: 'Prism', field: 'Optical and perceptual interfaces', q: 'How can interfaces use light and perception as a medium, not just a screen?' },
  { title: 'Meridian', field: 'Accessible computational experiences', q: 'Can a computational, artistic interface stay fully readable for everyone? This site is the answer in progress.', href: '#top' }
];

// The unnamed research initiative. Vision only: no names, mechanisms or specifications.
export const FOUNDATIONS = {
  title: 'Engineering the Foundations of Digital Sovereignty',
  question: 'What would it take for an entire community to possess, operate and govern its own technological infrastructure?',
  body: [
    'Most communities live on technology they do not own. Their conversations, money, records and knowledge pass through systems that someone else designs, runs and can switch off. This research asks what it would take to change that, not for one application but for the whole foundation a community stands on.',
    'It is a long-horizon engineering programme that treats infrastructure as something a community can hold in common: built to last for generations, governed by the people who depend on it, and resilient by design.'
  ],
  domains: [
    'Independent communications', 'Distributed computing', 'Community-owned infrastructure', 'Economic coordination',
    'Privacy and identity', 'Artificial intelligence', 'Collective governance', 'Knowledge preservation',
    'Cultural continuity', 'Education', 'Resilient physical and digital infrastructure', 'Technological self-determination'
  ],
  note: 'The work is confidential. What is shared here is the question and its scale.'
};

export const PROJECTS = [
  // ── Selected work ────────────────────────────────────────────────────────
  {
    slug: 'selah',
    title: 'Selah',
    tier: 'flagship',
    theme: 'consumer',
    domain: 'Intelligent spiritual companionship',
    headline: 'A companion you can talk to, inside a daily practice you keep.',
    lede: 'Selah is an eight-week discipleship app for men and women: daily scripture and devotionals, prayer, concrete daily tasks and a small accountability circle walking the same week. At its centre is Hey Selah, a voice agent you speak to naturally, that understands where you are in your program and can act on the app for you.',
    points: [
      { h: 'Hey Selah', p: 'Speak naturally and the agent answers in a streamed reply, finds the passage you mean with its citation, opens the right screen or starts a guided practice. A hybrid design handles common commands on the device and sends open questions to a model, so navigation feels instant and conversation feels considered.' },
      { h: 'A program, not a library', p: 'Adaptive onboarding assigns a track and a circle. Each day combines a reading, prayer and a task, and progress shows as streaks, milestones and a growth score built on consistency.' },
      { h: 'Community that holds you to it', p: 'Brotherhood and Sisterhood circles share a feed and a rhythm, so the people doing the same week can see each other and keep going.' },
      { h: 'Trust by design', p: 'Prayer requests and check-ins are private by default, separated per account at the database level. A crisis path routes people toward real help first, and anyone can delete their account and data from inside the app.' }
    ],
    engineering: 'Under the experience: React Native and Expo on the device, Supabase for data, authentication and row-level access control, a voice pipeline from speech to intent to app action, streaming model responses, scripture retrieval with citations, subscription infrastructure, journaling and reading views, animation and audio work, and native integration for microphone and notifications.',
    role: 'Mobile and AI engineer with the founder: the Hey Selah agent, product features, and the public site and App Store pages.',
    period: '2026–',
    stack: ['React Native', 'Expo Router', 'TypeScript', 'Supabase', 'Speech and LLM pipeline', 'Jest'],
    media: [
      { src: 'landing', alt: 'Selah landing page: the app mark above the headline “A quiet place to grow in faith.”', caption: 'The public site I built for the App Store launch.' },
      { src: 'program', alt: 'The program section listing scripture, prayer, daily tasks, circles, progress and Hey Selah', caption: 'One eight-week journey, two tracks, six parts of a daily rhythm.', span: 4 },
      { src: 'phone', alt: 'Selah landing page on a phone', caption: 'On a phone, where Selah lives.', phone: true }
    ],
    links: [{ label: 'theselahbibleapp.com', href: 'https://theselahbibleapp.com/' }],
    case: true,
    diagram: {
      label: 'Hey Selah: one sentence, two paths, one action.',
      text: [
        '  "open today’s reading and pray with me"',
        '           │',
        '      speech → text',
        '           │',
        '     intent router ──── known command ────► local action (navigate, start practice)',
        '           │',
        '           └── open question ──► model + scripture retrieval ──► streamed answer',
        '                                         │                       with citations',
        '                                         └──► app action, if the answer asks for one'
      ]
    },
    provenance: 'Product owner’s scope and the user’s brief; public facts from the selah_web repository (landing, privacy, deletion pages). The app repository was not opened for this site.'
  },
  {
    slug: 'claimetapp',
    title: 'ClaimetApp',
    tier: 'flagship',
    theme: 'enterprise',
    domain: 'Intelligent enterprise operations',
    headline: 'Raw field evidence in. Finished insurance documentation out.',
    lede: 'Restoration work after a water loss produces thousands of photographs, moisture readings, equipment logs and contents lists, and every one has to end up in documents an insurer will accept. ClaimetApp is the platform that carries a claim from the first photo in the field to the approved report, for field technicians, estimators, quality control and the office at the same time.',
    points: [
      { h: 'Evidence becomes structure', p: 'Photos from the field platform are analysed by vision models into contents inventories, equipment verification and pack-out box counts, each item tied back to the photograph that supports it.' },
      { h: 'Documents that stay correct', p: 'Insurance reports, schedules of loss and spreadsheets are generated from one canonical claim record. Change the claim and every dependent document is marked stale and regenerated, with versions kept.' },
      { h: 'Every role, one system', p: 'Technicians capture, estimators review and correct, quality control approves, and the office distributes, each from their own view of the same claim, with dashboards over the whole operation.' },
      { h: 'Integrations that recover', p: 'Encircle and Microsoft OneDrive stay in sync through webhooks for speed and scheduled reconciliation for correctness, so a lost notification never means lost data.' }
    ],
    engineering: 'A multi-tenant Django platform where each organisation’s data is separated at the database level, with Celery and Redis running document generation, AI analysis and synchronisation in the background. Around 300,000 lines of application code, 2,370 commits and a CI suite of 1,549 tests.',
    stat: { value: '$9 → $1', label: 'processing cost for a roughly 190-photo audit, after re-engineering the vision pipeline' },
    role: 'Lead engineer: architecture, product development, integrations and production operations, since 2020.',
    period: '2020–',
    stack: ['Django', 'PostgreSQL', 'Celery', 'Redis', 'Claude Vision', 'Encircle', 'Microsoft Graph'],
    media: [
      { src: 'claims', alt: 'Claims Manager listing four sample claims with loss type, insurer and document tags', caption: 'Claims Manager, shown with sample data.' },
      { src: 'home', alt: 'Operations launcher listing the workspace modules', caption: 'The operations launcher: audits, box counts, claims, customers, scope checklists, leases and more.' },
      { src: 'box-calculator', alt: 'Box count screen with its four-step guided tour', caption: 'Pack-out box counts estimated from claim photos.' }
    ],
    links: [
      { label: 'The Python behind the $9 to $1 audit', href: 'https://www.linkedin.com/pulse/i-cut-my-ai-photo-audit-cost-889-heres-python-behind-yakir-yaacov-8e22c/' },
      { label: 'Building vision audits that can explain their work', href: 'writing/reliable-vision-audits.html' },
      { label: 'Documents are data products', href: 'writing/documents-are-data-products.html' }
    ],
    case: true,
    diagram: {
      label: 'Two paths keep OneDrive in sync: notifications for speed, scheduled reconciliation for correctness.',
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
    provenance: 'Private client repository at ce4a1ae; README, module structure and CI suite (run 2026-12-13). Screens from a local copy with fictional claims.'
  },
  {
    slug: 'syntara',
    title: 'Syntara',
    tier: 'flagship',
    theme: 'platform',
    domain: 'An environment for building software with AI',
    headline: 'Describe the software. Watch it get planned, built, verified and checkpointed.',
    lede: 'Syntara is a software engineering platform where AI does real engineering work on real repositories. A person describes an idea; App Studio turns it into a product blueprint with an architecture and a design system; agents plan each change, edit the code through controlled tools, run the checks and record a Git checkpoint you can roll back to. It is the infrastructure underneath AI-assisted software, not a chat window on top of it.',
    points: [
      { h: 'Idea to blueprint', p: 'App Studio turns a description into a structured blueprint: features, architecture, data and a chosen design system, then builds it one verified milestone at a time.' },
      { h: 'Any model, routed per step', p: 'Hosted APIs or local models through Ollama, LM Studio and llama.cpp, behind one adapter layer. Routing can give planning, implementation and review different models.' },
      { h: 'Agents with real tools', p: 'A coordinated set of agents handles requirements, architecture, implementation, verification and repair, using policy-filtered tools on a real Git repository and a library of 568 engineering skills.' },
      { h: 'Evidence and rollback', p: 'Every task ends in verification and a checkpoint commit. Checks it cannot run are reported as unsupported, never counted as passes, and restore always creates a new commit instead of rewriting history.' }
    ],
    engineering: 'TypeScript across a server, a web studio and the agent runtime: 57,000 lines in 326 files, 838 tests in two suites, a skill index built from 15 repositories, a live event stream, preview and deployment, and research into coordinating many agents on one change.',
    role: 'Creator: product, architecture and implementation.',
    period: '2026–',
    stack: ['TypeScript', 'Node.js', 'React', 'Git', 'Ollama / LM Studio / hosted APIs'],
    media: [
      { src: 'intelligence', alt: 'Execution console: a graph of the steps one task took, with counts for model calls, tokens, tool calls and checks', caption: 'The execution console, drawn from one task’s recorded events.' },
      { src: 'project', alt: 'Project builder showing a completed task with its timeline, budget, checkpoint and verification summary', caption: 'A finished task: plan, model calls, checkpoint and verification.' },
      { src: 'history', alt: 'History tab listing the checkpoint commit on top of the project’s first commit', caption: 'Checkpoints are ordinary Git commits.' }
    ],
    links: [],
    deep: 'syntara.html',
    case: true,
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
    provenance: 'Private repository at 83d0afe; README, SECURITY.md, TESTING.md; full suite and a test-mode task run on 2026-12-13.'
  },
  {
    slug: 'patch',
    title: 'PATCH',
    tier: 'flagship',
    theme: 'agent',
    domain: 'Artificial intelligence for operational work',
    headline: 'An agent that takes part in the work, not one that waits for questions.',
    lede: 'Most AI assistants answer and forget. PATCH is the operations agent inside ClaimetApp, built to carry work forward: it knows the open tasks and modules, keeps track of commitments, notices when work drifts out of sequence, prepares the day and turns a meeting into approved next actions.',
    points: [
      { h: 'Acts through audited tools', p: 'A tool-use loop changes real records, and every action it takes is written to an audit trail.' },
      { h: 'Remembers commitments', p: 'Commitments are tracked on top of the task system, with proactive nudges and detection when work starts drifting from its plan.' },
      { h: 'Briefs the day', p: 'Morning and evening briefs summarise what moved, what is due and what needs attention, plus a focus console with dictation.' },
      { h: 'Meetings become work', p: 'Meetings link to calendar events, gather a pre-meeting brief and live notes, and extract decisions and proposed actions. Nothing becomes a task until a person approves it.' }
    ],
    engineering: 'Built on Claude tool use inside a Django application: a persistent agent layer with context drawn from tasks, modules, activity and code, a registry of skills and tools, and approval gates between what the agent proposes and what it is allowed to change.',
    role: 'Designer and engineer.',
    period: '2026–',
    stack: ['Claude tool use', 'Django', 'PostgreSQL', 'Calendar integration'],
    media: [],
    links: [],
    diagram: {
      label: 'Answering versus participating.',
      text: [
        '  question ──► answer                              (an assistant)',
        '',
        '  context ──► plan ──► propose ──► approve ──► act ──► audit ──► follow up',
        '     ▲                                                              │',
        '     └──────────── commitments · briefs · meetings ◄────────────────┘   (PATCH)'
      ]
    },
    provenance: 'ClaimetApp repository, the agent module’s README. Integrations are described at the level of what they do only.'
  },
  {
    slug: 'petals-and-peril',
    title: 'Petals & Peril',
    tier: 'flagship',
    theme: 'world',
    domain: 'Procedural generation and game systems',
    headline: 'Cities, roads and ruins generated from code, then rendered without opening the game.',
    lede: 'Petals & Peril is a two-player RPG built on Minecraft 1.20.1 and Forge. The engineering is in its systems: every location is assembled by code from a shared kit of building pieces, a world atlas places each one in a biome that fits, quests compile from source files, and one damage pipeline resolves every hit in the game.',
    points: [
      { h: 'Architecture as code', p: 'Site generators build cities, villages, estates and dungeons from a shared kit of pieces. Nothing is a pasted schematic, so every build can be changed, regenerated and tested.' },
      { h: 'An atlas that reads the land', p: 'Each site asks the world for a ranked list of biomes near its planned point and stands in the real biome the search finds. Roads are laid from where each site actually stands.' },
      { h: 'One path for every hit', p: 'Weapon, spell and follow-up damage resolve through a single pipeline, with elemental reactions, relic sets, skill trees and class resources feeding one formula.' },
      { h: 'Tools that see the build', p: 'An offline renderer exports a site’s real plan and draws it as isometric, top-down and street-level images, and an audit mode checks every block’s texture across all sites.' }
    ],
    engineering: '158 server scripts and about 47,000 lines of KubeJS, a Node and Python toolchain for rendering, quest compilation and server packaging, 98 test files, and a boot check that loads the whole pack in a throwaway world before any deploy.',
    role: 'Designer and engineer: systems, generators and tooling.',
    period: '2026–',
    stack: ['KubeJS', 'JavaScript', 'Node.js', 'Python', 'Minecraft Forge 1.20.1'],
    media: [
      { src: 'city', alt: 'Isometric render of a walled city generated from code, with towers and terraces', caption: 'A walled city, generated from the build kit and drawn by the offline renderer.' },
      { src: 'city-plan', alt: 'Steep overhead render of the same city showing its ring streets', caption: 'The same city from above: ring streets and districts.' },
      { src: 'village', alt: 'Isometric render of a farming village beside a river', caption: 'A farming village placed in lowland by the world atlas.' },
      { src: 'estate', alt: 'Isometric render of a walled desert estate with courtyards and a pool', caption: 'A desert estate.' },
      { src: 'sanctuary', alt: 'Isometric render of a stone sanctuary among blossom trees', caption: 'A sanctuary.' },
      { src: 'kit-proof', alt: 'Isometric render of a dark stone gatehouse used to prove build-kit pieces', caption: 'A proof build for new kit pieces.' }
    ],
    attribution: 'Renders use Minecraft and third-party mod textures. Minecraft is a trademark of Mojang Studios; the pack builds on the SUPERIOR RPG modpack.',
    links: [],
    case: true,
    provenance: 'Private repository at c1c00311; README, docs/DAMAGE_PIPELINE.md, WORLD_ATLAS.md, ENGINEERING_RULES.md, tools/dev/render_site.cjs. Renders from handoffs/art/renders.'
  },
  {
    slug: 'secretariat',
    title: 'Secretariat',
    tier: 'flagship',
    theme: 'commercial',
    domain: 'Commercial algorithmic trading software',
    headline: 'Trading automation that hundreds of subscribers paid for.',
    lede: 'Secretariat was commercial trading automation software, sold by subscription and run by customers on their own machines. I was its founding engineer: the trading engine, the on-chain data that fed it, the licensing that protected it, the builds customers installed and the operations that kept it running for four years.',
    points: [
      { h: 'Automation on live data', p: 'The engine acted on on-chain market data through RPC integrations and had to behave correctly when that data arrived late or stopped.' },
      { h: 'Software customers install', p: 'Compiled, packaged builds for distribution and a licensing system for subscribers.' },
      { h: 'Operated, not just built', p: 'Releases, upgrades, customer support and production fixes for a paying user base, from 2017 to 2021.' }
    ],
    engineering: 'Python throughout, compiled with Nuitka for distribution, with Alchemy RPC for on-chain data, a licensing service and the deployment pipeline behind each release.',
    stat: { value: 'Hundreds', label: 'of paying subscribers' },
    role: 'Founding engineer: architecture, implementation, licensing, distribution and operations.',
    period: '2017–2021',
    stack: ['Python', 'Nuitka', 'Alchemy RPC', 'Licensing'],
    media: [],
    links: [],
    provenance: 'From the résumé record.'
  },

  // ── Applications & commercial products ──────────────────────────────────
  {
    slug: 'bluewayve',
    title: 'BlueWayve',
    tier: 'product',
    group: 'Mobile & social',
    domain: 'Native mobile social platform',
    headline: 'Make voting social.',
    lede: 'A native iOS app that pairs friends into voting duos: a shared real-time chat, an Election Day countdown, short video, push notifications and admin-run message campaigns that reach every duo at the right moment.',
    body: 'Built in SwiftUI on Supabase: a Realtime channel per duo with throttled typing indicators, row-level security over user data, triggers feeding a push queue delivered through APNs, and an admin console that schedules campaigns by the days left before the election.',
    role: 'Client build, delivered in milestones.',
    stack: ['SwiftUI', 'Swift Concurrency', 'Supabase Realtime', 'PostgreSQL', 'APNs'],
    media: [
      { src: 'welcome', alt: 'BlueWayve welcome screen with the wave logo', caption: 'First launch.', phone: true },
      { src: 'duo-home', alt: 'Home screen with an active duo, days to vote and campaign messages', caption: 'A duo’s home.', phone: true },
      { src: 'campaigns', alt: 'Admin campaigns list with message sequences', caption: 'Admin campaigns.', phone: true },
      { src: 'schedule', alt: 'Admin schedule settings with automation toggles', caption: 'Scheduling.', phone: true }
    ],
    links: [{ label: 'bluewayve.com', href: 'https://bluewayve.com/' }, { label: 'source', href: 'https://github.com/ya1-oa/BlueWayve' }],
    case: true,
    provenance: 'iOS source at 30f4b5b; backend description from the owner’s record.'
  },
  {
    slug: 'taskscribe',
    title: 'TaskScribe',
    tier: 'product',
    group: 'AI tools',
    domain: 'Turning conversations into actionable work',
    headline: 'Speak your thoughts. Get a checklist your client can act on.',
    lede: 'Record a rambling project update; seconds later your client receives a tidy, prioritised checklist by email and a shareable link. Built for consultants, agencies and freelancers, whose action items otherwise die between saying and sending.',
    body: 'A Next.js app owns the data and delivery; a stateless Python service transcribes with Whisper and extracts a typed checklist with a schema-constrained model call, on a Redis-backed worker. Results come back over an HMAC-signed callback, and every run is a tracked job with status, attempts and errors.',
    role: 'Designer and engineer.',
    stack: ['Next.js', 'TypeScript', 'FastAPI', 'Whisper', 'PostgreSQL', 'Redis'],
    media: [{ src: 'demo', alt: 'TaskScribe: a voice update transcript beside the structured checklist it produced', caption: 'From a spoken update to a prioritised checklist.' }],
    links: [],
    case: true,
    provenance: 'Private repository at 71da516; README and ARCHITECTURE.md (eight ADRs).'
  },
  {
    slug: 'courier-radar',
    title: 'Courier Radar',
    tier: 'product',
    group: 'AI tools',
    domain: 'Decision support for delivery workers',
    headline: 'Where should a courier wait next?',
    lede: 'Delivery couriers lose real money to idle time and bad positioning. Courier Radar turns location, observed offers, restaurant density and time of day into a recommendation for where to wait between deliveries, and it only learns from what it actually observed.',
    body: 'A phone-first app with a dispatch model that separates delivery from waiting, a forecast of offer arrivals, and closed-loop learning: each recommendation is checked later against the offers that arrived before it is allowed to influence ranking. Built from my own experience of the problem, across twelve recorded build passes and a zero-dependency test suite.',
    role: 'Designer and engineer.',
    stack: ['JavaScript', 'MapLibre', 'Supabase', 'Vercel', 'PWA', 'Node test runner'],
    media: [
      { src: 'stats', alt: 'Delivery performance screen with earnings reconciliation', caption: 'Performance and earnings reconciliation.', phone: true },
      { src: 'settings', alt: 'Plan screen with the rider speed model', caption: 'The rider’s speed model.', phone: true }
    ],
    links: [{ label: 'source', href: 'https://github.com/ya1-oa/courier-radar' }, { label: 'An absent offer is not a decline', href: 'courier-evidence.html' }],
    case: true,
    diagram: {
      label: 'Only observed transitions change what the model believes.',
      text: [
        '  offer seen ──► offer accepted ──► active delivery ──► idle (observed)',
        '      │                                                   ▲',
        '      ├──► offer gone, outcome observed ──► recorded       │',
        '      └──► offer gone, outcome unseen ──► unknown          │',
        '  GPS gap ──────────────────────────────► excluded ───────┘'
      ]
    },
    provenance: 'Public repository at 04b3201; README, BUILD_HISTORY.md, tests.'
  },
  {
    slug: 'opportunity-desk',
    title: 'Opportunity Desk',
    tier: 'product',
    group: 'AI tools',
    domain: 'Business development intelligence',
    headline: 'An operating environment for winning work.',
    lede: 'Opportunity Desk brings the whole business-development pipeline into one place: discovering opportunities, scoring fit, preparing proposals grounded in real evidence, tracking every submission through response and interview to outcome, and showing which efforts actually convert.',
    body: 'Next.js and PostgreSQL with an installable PWA. Every stage carries an immutable first timestamp, conversion is reported per cohort with confidence intervals, OAuth tokens are encrypted, and notifications go through an idempotent outbox.',
    role: 'Designer and engineer.',
    stack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'PWA'],
    media: [],
    links: [],
    provenance: 'Private repository at 1de69be; README.'
  },
  {
    slug: 'web3-membership',
    title: 'Web3 membership and referrals',
    tier: 'product',
    group: 'Web3',
    domain: 'Reusable on-chain membership infrastructure',
    headline: 'Memberships, subscriptions and referral rewards as one reusable system.',
    lede: 'A modular system any product can plug in: subscriptions as NFTs, a three-level referral tree, and rewards paid automatically in the same transaction as each registration or renewal, only to referrers whose own membership is active.',
    body: 'Solidity contracts for the token, the referral storage and logic, and the subscription NFT, deployed with Hardhat, plus a React and TypeScript dashboard where members see their status, referrals and rewards.',
    role: 'Designer and engineer.',
    stack: ['Solidity', 'Hardhat', 'React', 'TypeScript', 'ERC-20', 'ERC-721'],
    media: [],
    links: [{ label: 'source', href: 'https://github.com/ya1-oa/web3-referral-system' }],
    provenance: 'Public repository web3-referral-system; README.'
  },
  {
    slug: 'commerce',
    title: 'Commerce and storefronts',
    tier: 'product',
    group: 'Commerce',
    domain: 'E-commerce engineering and brand experiences',
    headline: 'Storefronts that look like the brand and sell like a store.',
    lede: 'Headless commerce builds for brands: Aesthetify, a Shopify Hydrogen storefront for phone and tablet cases, and La Natureal, a botanical perfume and candle brand, plus Caseify and earlier storefront work. Product catalogs, editorial content, custom interfaces and the deployment behind them.',
    body: 'Shopify Hydrogen and the Storefront API for commerce, Sanity for editorial content, React, TypeScript and Tailwind for the interface, deployed on Linux with Nginx and GitHub Actions.',
    role: 'Storefront engineering.',
    stack: ['Shopify Hydrogen', 'React', 'TypeScript', 'Sanity', 'Tailwind', 'Nginx'],
    media: [{ src: 'la-natureal', alt: 'La Natureal storefront: “Small rituals, beautifully alive.” beside a rose arch', caption: 'La Natureal storefront.' }],
    links: [{ label: 'Aesthetify source', href: 'https://github.com/ya1-oa/aesthetify' }],
    provenance: 'Public aesthetify repository; storefront screenshot from the site’s existing images; deliveries from the résumé record.'
  },
  {
    slug: 'trading-lab',
    title: 'The Trading Lab',
    tier: 'product',
    group: 'Education',
    domain: 'Interactive financial education',
    headline: 'Learn the market by trading a simulated one.',
    lede: 'A trading education product where people learn by doing: market and limit orders against a simulated market, fills, positions and P&L, performance analysis and a trade journal, with subscription and referral payments.',
    body: 'React and TypeScript on the front end, Node.js and Redis for order matching and live positions.',
    role: 'Full-stack engineer.',
    stack: ['React', 'TypeScript', 'Node.js', 'Redis'],
    media: [],
    links: [],
    provenance: 'From the résumé record.'
  },
  {
    slug: 'breach-lab',
    title: 'Breach Lab',
    tier: 'product',
    group: 'Education',
    domain: 'Engineering education through mastery',
    headline: 'Study → Type → Assemble → Generate → Extend → Defend.',
    lede: 'An instructional system for programming and defensive security built on staged independence. Each stage removes a layer of support, from studying a worked solution to defending a system on your own, and a room counts as passed only after delayed recall.',
    body: 'The design question is how to get from guided instruction to genuine independent capability, and to measure it.',
    role: 'Designer.',
    stack: ['Curriculum design', 'Rubrics'],
    media: [],
    links: [],
    provenance: 'Owner’s design record.'
  },
  {
    slug: 'steamweaver',
    title: 'Steamweaver',
    tier: 'product',
    group: 'Education',
    domain: 'Learning through play',
    headline: 'A glyph language you learn by using it.',
    lede: 'An educational game system built around a small symbolic language. Players learn to read and write it through challenges that build on each other, so the mechanics are the lessons.',
    body: 'A playable commission runs inside The Hall’s prototype.',
    role: 'Designer and engineer.',
    stack: ['JavaScript'],
    media: [],
    links: [],
    provenance: 'Owner’s record; playable inside The Hall prototype.'
  },
  {
    slug: 'more',
    title: 'Tools and earlier work',
    tier: 'product',
    group: 'Utilities',
    domain: 'Independent applications and utilities',
    headline: 'Smaller tools, each built to solve one thing well.',
    lede: 'Apex, an offline-first installable training tracker that keeps every record on the device. TimedClicker, a desktop automation tool compiled to a native binary with Nuitka. A Bitcoin wallet balance checker. Web3 Social, a decentralised social application. An artifact text editor. Wealth Village, a community platform with crypto payments.',
    body: '',
    role: 'Designer and engineer.',
    stack: ['PWA', 'Python', 'Selenium', 'Nuitka', 'Solidity'],
    media: [],
    links: [{ label: 'GitHub', href: 'https://github.com/ya1-oa' }],
    provenance: 'Public repositories apex-app, TimedClicker, btc-price-checker, web3-social, artifact_text_editor; private wealthvillage-build (structure only).'
  },

  // ── Advanced systems & research ─────────────────────────────────────────
  {
    slug: 'layer-1',
    title: 'Layer-1 blockchain engineering',
    tier: 'research',
    domain: 'Building the foundations of distributed networks',
    headline: 'The code that lets independent computers agree.',
    lede: 'Building an application on a blockchain means trusting the network underneath. On a Layer-1 founding team I worked on that network itself: how independent computers find each other, check every transaction and block, stay in sync, and agree on one history even when they briefly disagree.',
    points: [
      { h: 'Consensus', p: 'Co-designed with the founding team and proven on a public multi-node testnet.' },
      { h: 'Peer networking and sync', p: 'C++ peer-to-peer networking, block and transaction validation, mempool and synchronisation.' },
      { h: 'Chain reorganisation', p: 'When competing histories appear, roll state back to the fork and replay the winning chain.' },
      { h: 'Cryptography and serialization', p: 'Rust modules for cryptography, key management and deterministic serialization, so every node encodes the same data to the same bytes.' }
    ],
    role: 'Core blockchain engineer, founding team.',
    period: '2018–2019',
    stack: ['C++', 'Rust', 'Cryptography', 'P2P networking'],
    media: [],
    links: [],
    diagram: {
      label: 'A chain reorganisation: the network switches to the heavier history.',
      text: [
        '  … ── B4 ── B5 ── B6a                 current tip',
        '              │',
        '              └── B6b ── B7b ── B8b    heavier fork arrives',
        '',
        '  1. find the fork point (B5)   2. undo B6a   3. apply B6b … B8b   4. new tip: B8b'
      ]
    },
    provenance: 'From the résumé record. The employer and code are confidential.'
  },
  {
    slug: 'hall',
    title: 'The Hall',
    tier: 'research',
    domain: 'Intelligence, education and simulated environments',
    headline: 'How do intelligent systems and people learn inside a persistent world?',
    lede: 'The Hall is a research environment where AI agents and people develop capabilities over time. It explores persistent agent memory, identity and continuity, tool systems, capability-based progression in which rooms open when a skill is demonstrated, deterministic simulation, evaluation, and spatial interfaces for learning.',
    points: [
      { h: 'ASI Console', p: 'A playable, deterministic five-turn simulation: balance evaluation, oversight and capacity, and read the decision log that explains the outcome.' },
      { h: 'Earned standing', p: 'A school whose rooms open on demonstrated capability rather than time spent, with tests that run in the browser.' }
    ],
    role: 'Independent research.',
    period: '2026–',
    stack: ['JavaScript', 'Deterministic simulation', 'Agent memory'],
    media: [],
    links: [{ label: 'Play ASI Console', href: 'console.html' }, { label: 'Start with a simulation you can replay', href: 'journal.html' }],
    provenance: 'ASI Console is on this site; design records and the owner’s brief.'
  }
];
