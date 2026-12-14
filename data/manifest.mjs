// Meridian manifest — the single source of truth for the page and the terminal.
//
// Featured projects (`featured` = order) get a full stop on the journey with `highlights`.
// Everything else appears in the lab as a one-liner (`line`). `provenance` records where a
// description was verified; it is for the owner and is not rendered. Archive entries with
// `hidden: true` are not published until they have a description.
//
// Edit this file, then run `node tools/build.mjs`.

export const SITE = {
  "name": "Yakir Yaacov",
  "role": "Senior Software Engineer",
  "location": "Los Angeles",
  "origin": "https://ya1-oa.github.io",
  "email": "galaxielsaga@gmail.com",
  "github": "https://github.com/ya1-oa",
  "resumePdf": "Yakir-Yaacov-Resume.pdf",
  "version": "1.0.0",
  "intro": "I write consensus code, production backends and the interfaces on top of them.",
  "lead": "Ten years of shipped software. C++ and Rust on a Layer-1 founding team. A commercial Python trading system with paying subscribers. Today I lead ClaimetApp, where vision models turn field photographs into insurance documentation. The map behind this page is drawn the same way I build: a field, its gradient, one glyph per cell.",
  "since": "Production software since 2016, from client web delivery to commercial Python systems and application engineering.",
  "updated": "December 2026"
};

export const EXPERIENCE = [
  {
    "org": "All Phase Consulting",
    "title": "Senior Software Engineer II",
    "period": "2020–Present",
    "points": [
      "Lead engineering for ClaimetApp, a production platform that turns field evidence into insurance documentation. Own Django services, PostgreSQL access controls, asynchronous jobs, and production releases.",
      "Built integrations with Encircle and Microsoft Graph/OneDrive, including OAuth, webhook processing, and periodic reconciliation.",
      "Built Claude-powered photo and document workflows. Reduced processing cost from about $9 to $1 for one roughly 190-photo audit."
    ]
  },
  {
    "org": "Secretariat",
    "title": "Founding Engineer, Python Systems",
    "period": "2017–2021",
    "points": [
      "Built and operated a commercial Python trading automation system serving hundreds of paying subscribers. Owned on-chain data integrations, licensing, deployments, and production support."
    ]
  },
  {
    "org": "Confidential Layer-1 Startup",
    "title": "Core Blockchain Engineer, Founding Team",
    "period": "2018–2019 (concurrent)",
    "points": [
      "Co-designed consensus with the founding team through a public multi-node testnet. Implemented C++ peer networking, validation, and chain reorganization, plus Rust serialization and cryptography modules."
    ]
  },
  {
    "org": "Image It Inc.",
    "title": "Web Developer",
    "period": "Started 2016",
    "points": [
      "Worked on the web delivery team building and maintaining production websites for clients. Handled website updates, feature changes, integrations, and releases.",
      "Developed PHP/Laravel applications and internal tools, integrated REST APIs, and supported multi-site deployments."
    ]
  }
];

export const SKILLS = [
  "React",
  "TypeScript",
  "JavaScript",
  "Python",
  "Django",
  "FastAPI",
  "Node.js",
  "PostgreSQL",
  "Redis",
  "Celery",
  "Docker",
  "SwiftUI",
  "Supabase",
  "REST",
  "GraphQL",
  "Microsoft Graph",
  "Wix/Velo",
  "C++",
  "Rust"
];

export const SERVICES = [
  {
    "slug": "audit",
    "title": "Workflow reliability audit",
    "body": "A bounded diagnostic of one handoff, such as field photos and notes becoming a review-ready report. I map where work is repeated or silently lost, and you get a written fix plan with an implementation quote."
  },
  {
    "slug": "pilot",
    "title": "One-workflow pilot",
    "body": "A fixed-scope build of one report, integration or automation, with written inputs and outputs, acceptance examples, a human review step and a handoff. Hosting, new scope and support are quoted separately."
  },
  {
    "slug": "integration",
    "title": "Integration and AI pipeline engineering",
    "body": "Python, Django, FastAPI and TypeScript work on webhooks with reconciliation, Microsoft Graph and third-party APIs, and LLM or vision workflows where cost, uncertainty and review are designed in from the start."
  }
];

export const WRITING = [
  {
    "title": "Building Vision Audits That Can Explain Their Work",
    "href": "writing/reliable-vision-audits.html",
    "topic": "AI systems",
    "date": "2026-08"
  },
  {
    "title": "Token Budgets Are an Architecture Decision",
    "href": "writing/token-budgets-are-architecture.html",
    "topic": "LLM operations",
    "date": "2026-08"
  },
  {
    "title": "Documents Are Data Products",
    "href": "writing/documents-are-data-products.html",
    "topic": "Workflow design",
    "date": "2026-08"
  },
  {
    "title": "Start with a simulation you can replay",
    "href": "journal.html",
    "topic": "The Hall",
    "date": "2026"
  },
  {
    "title": "An absent offer is not a decline",
    "href": "courier-evidence.html",
    "topic": "Courier Radar",
    "date": "2026"
  }
];

export const PROJECTS = [
  {
    "slug": "claimetapp",
    "title": "ClaimetApp",
    "featured": 1,
    "status": "In production",
    "group": "production",
    "access": "Private client system",
    "period": "2020–Present",
    "role": "Lead engineer: architecture, development and production operations",
    "domain": "Claims operations",
    "summary": "I lead architecture, development and production operations for a multi-tenant platform that turns field evidence into insurance documentation.",
    "stack": [
      "Django",
      "PostgreSQL row-level security",
      "Celery",
      "Redis",
      "Encircle",
      "Microsoft Graph / OneDrive",
      "Claude Vision"
    ],
    "sections": [
      {
        "h": "What I built",
        "p": [
          "Django services, PostgreSQL row-level security, Celery/Redis workers, and integrations with Encircle and Microsoft Graph. Claude Vision workflows support contents inventories, equipment verification and pack-out estimates."
        ]
      },
      {
        "h": "Production tradeoff",
        "p": [
          "Webhook notifications can arrive late or more than once. I paired OneDrive notifications with periodic delta reconciliation so synchronization can recover independently of notification delivery."
        ]
      },
      {
        "h": "Evidence that can explain itself",
        "p": [
          "Room attribution is treated as its own pipeline: a photograph matched to the wrong room makes even a correct detection wrong. “Not detected” and “not evaluated” are kept as different states, and every confirmed item points back to the photograph that supports it.",
          "Generated PDFs and spreadsheets read from one canonical claim record, so a change to the claim marks dependent documents stale instead of letting them disagree."
        ]
      },
      {
        "h": "Measured result",
        "p": [
          "One roughly 190-photo audit went from approximately $9 to $1 in processing cost. This is a single batch comparison. The technical write-up explains the Python changes."
        ]
      }
    ],
    "diagram": {
      "label": "Two independent paths keep OneDrive in sync: notifications for speed, scheduled delta reconciliation for correctness.",
      "text": [
        "  OneDrive ──webhook (late, duplicated, or missing)──┐",
        "      │                                              ▼",
        "      │                                     ┌──────────────────┐",
        "      └──── scheduled delta query ────────► │  sync worker     │──► claim record",
        "            (cursor persisted)               │  idempotent by   │      (canonical)",
        "                                             │  item + version  │         │",
        "                                             └──────────────────┘         ▼",
        "                                                               reports marked stale",
        "                                                               → regenerated"
      ]
    },
    "sources": [
      {
        "kind": "article",
        "label": "Cost breakdown: the Python behind the audit change",
        "href": "https://www.linkedin.com/pulse/i-cut-my-ai-photo-audit-cost-889-heres-python-behind-yakir-yaacov-8e22c/"
      },
      {
        "kind": "page",
        "label": "Building Vision Audits That Can Explain Their Work",
        "href": "writing/reliable-vision-audits.html"
      },
      {
        "kind": "page",
        "label": "Documents Are Data Products",
        "href": "writing/documents-are-data-products.html"
      },
      {
        "kind": "page",
        "label": "Token Budgets Are an Architecture Decision",
        "href": "writing/token-budgets-are-architecture.html"
      }
    ],
    "notes": [
      "Client work: code and data stay private. The published screens use a local copy seeded with fictional claims."
    ],
    "provenance": "Private client repository; module structure read on 2026-12-10. CI test suite run on 2026-12-13 at commit ce4a1ae: 1,548 of 1,549 pass. No code or client data is published; screens come from a local copy seeded with fictional claims.",
    "highlights": [
      "Multi-tenant Django and PostgreSQL with row-level security; Celery and Redis workers.",
      "Encircle and Microsoft Graph integrations. Webhooks paired with delta reconciliation, so sync recovers on its own.",
      "Claude Vision audits for contents, equipment and pack-outs: about $9 to $1 on a 190-photo audit."
    ]
  },
  {
    "slug": "courier-radar",
    "title": "Courier Radar",
    "featured": 4,
    "status": "Open source",
    "group": "active",
    "access": "Open source on GitHub",
    "period": "2026",
    "role": "Independent: design, implementation and tests",
    "domain": "Location-aware decision support",
    "summary": "A location-aware planning tool that helps a delivery courier assess where to spend the next idle interval, without treating missing observations as decisions.",
    "stack": [
      "JavaScript (ES modules)",
      "Node test runner",
      "Vercel functions",
      "Supabase",
      "MapLibre",
      "PWA"
    ],
    "sections": [
      {
        "h": "The problem",
        "p": [
          "Courier Radar estimates where a delivery courier might spend their next idle interval. The app can observe a location or an on-screen offer, but an observation gap does not tell it what the courier decided."
        ]
      },
      {
        "h": "How it treats incomplete data",
        "p": [
          "The dispatch model separates active delivery time from waiting time. A gap in GPS observations does not count as waiting. When an offer disappears from the screen, the recorded state depends on what was observed. Treating those gaps as observed waiting would inflate the model’s confidence in an area where it has less evidence."
        ]
      },
      {
        "h": "What the tests check",
        "p": [
          "The dispatch suite covers time blocks, GPS gaps and delivery transitions. Further suites cover offer parsing, screen inspection and review logic. The whole suite runs with `npm test` and needs no dependencies."
        ]
      },
      {
        "h": "Next",
        "p": [
          "Replace the source-text smoke assertion in the capture handler with a replayed synthetic screen sequence, so the event boundary is tested as behavior instead of as a string match."
        ]
      }
    ],
    "diagram": {
      "label": "Observation states. Only observed transitions change what the model believes about a decision.",
      "text": [
        "  offer seen ──► offer accepted ──► active delivery ──► idle (observed)",
        "      │                                                   ▲",
        "      ├──► offer gone, outcome observed ──► recorded       │",
        "      └──► offer gone, outcome unseen ──► UNKNOWN          │",
        "                                         (not a decline)  │",
        "  GPS gap ──────────────────────────────► excluded ───────┘",
        "                                         (not waiting)"
      ]
    },
    "sources": [
      {
        "kind": "repo",
        "label": "ya1-oa/courier-radar",
        "href": "https://github.com/ya1-oa/courier-radar"
      },
      {
        "kind": "page",
        "label": "Engineering note: An absent offer is not a decline",
        "href": "courier-evidence.html"
      }
    ],
    "notes": [],
    "provenance": "Test suite run for this site on 2026-12-10 and again on 2026-12-13 at commit 04b3201 (Node 22): 39 of 40 tests pass. The failing test is the known smoke assertion described below.",
    "highlights": [
      "Separates active delivery from waiting. GPS gaps are excluded, never counted as idle.",
      "An unseen offer is unknown, not a decline. The model learns only from what it observed.",
      "Zero-dependency test suite: dispatch, parsing, screen inspection, review."
    ]
  },
  {
    "slug": "bluewayve",
    "title": "BlueWayve",
    "featured": 5,
    "status": "Shipped",
    "group": "production",
    "access": "Source on GitHub",
    "period": null,
    "role": "iOS and backend engineering",
    "domain": "Mobile social platform",
    "summary": "I built a SwiftUI and Supabase app that pairs people into voting duos, with real-time chat, push notifications and admin-run message campaigns.",
    "stack": [
      "SwiftUI",
      "Swift Concurrency",
      "Supabase Realtime",
      "PostgreSQL",
      "APNs"
    ],
    "sections": [
      {
        "h": "Product",
        "p": [
          "A social iOS app built around civic participation: people pair up with a friend into a duo and stay connected through Election Day, with real-time chat, push notifications and scheduled campaign messages."
        ]
      },
      {
        "h": "Client and backend",
        "p": [
          "Each duo has its own Supabase Realtime channel; typing indicators are throttled broadcasts on it. Duo requests, invites, reports, bans, blocks, campaigns and scheduled messages each have their own table, 17 used from the client. The database schema and server functions live outside this repository."
        ]
      },
      {
        "h": "Walkthrough",
        "p": [
          "Trace message persistence, real-time delivery and push notification as separate paths, so a message that appears in chat but never produces a push can be investigated one path at a time."
        ]
      }
    ],
    "diagram": {
      "label": "Three paths for one message. A message can succeed on one path and fail on another.",
      "text": [
        "  client ──insert──► messages ──► duo realtime channel ──► partner's chat",
        "     │",
        "     ├──broadcast──► typing (throttled, 1 per 2 s) ──► partner's indicator",
        "     │",
        "     └──device token──► push_tokens ──► server-side push ──► APNs",
        "",
        "  \"In chat but no push\" → the message row exists and realtime worked; check the token and the push path"
      ]
    },
    "sources": [
      {
        "kind": "repo",
        "label": "ya1-oa/BlueWayve",
        "href": "https://github.com/ya1-oa/BlueWayve"
      },
      {
        "kind": "site",
        "label": "bluewayve.com",
        "href": "https://bluewayve.com/"
      }
    ],
    "notes": [],
    "provenance": "iOS source read on 2026-12-13 at commit 30f4b5b. Claims are limited to what the client code shows; the database schema and server functions are not in this repository. App Store availability was not rechecked.",
    "highlights": [
      "Native SwiftUI with Swift concurrency: a Realtime channel per duo, throttled typing indicators, push.",
      "Duo invites, SMS and email verification, reports and bans, delivered in milestones.",
      "Admin console: message campaigns scheduled by days left before the election, plus live row counts."
    ]
  },
  {
    "slug": "syntara",
    "title": "Syntara",
    "deep": "syntara.html",
    "status": "Active development",
    "group": "active",
    "access": "Private repository",
    "period": "2026",
    "role": "Independent: architecture and implementation",
    "domain": "Agentic software engineering",
    "summary": "A self-hostable, model-independent software engineering platform. You describe a change; it plans, edits a real Git repository through policy-filtered tools, runs verification and checkpoints the evidence.",
    "stack": [
      "TypeScript on Node.js 24",
      "Vite web client",
      "Git",
      "Docker",
      "Ollama / LM Studio / hosted APIs"
    ],
    "sections": [
      {
        "h": "The loop",
        "p": [
          "A developer connects a model, imports a repository, describes one scoped change and reviews the plan. Syntara edits the repository through policy-filtered tools, runs real verification, checkpoints the result and shows the evidence, with a preview and an explicit rollback point."
        ]
      },
      {
        "h": "Model independence",
        "p": [
          "Any model can drive it: a hosted API with your own key, or a local runtime such as Ollama or LM Studio. A routing strategy can assign a lighter or heavier model to each step (planning, implementation, review, debugging) from a pool across providers."
        ]
      },
      {
        "h": "Security model",
        "p": [
          "Version 0.1 is intended for a single trusted team on one machine or private network. It runs model-generated commands constrained by policy, not by a sandbox, so it must not be exposed as an open service. Public multi-tenant execution is blocked until a container-isolation milestone.",
          "Within that boundary: scrypt password hashes, rate-limited sign-in, hashed session tokens, CSRF headers bound to the session, a setup token for first-run ownership, and role checks on every workspace handler."
        ]
      }
    ],
    "diagram": {
      "label": "One change, end to end.",
      "text": [
        "  describe ──► plan ──► review plan ──► edit repo (policy-filtered tools)",
        "                                              │",
        "        rollback ◄── checkpoint ◄── verify (tests, typecheck) ◄─┘",
        "                         │",
        "                         └──► evidence ledger + preview"
      ]
    },
    "sources": [],
    "notes": [],
    "provenance": "Private repository; README and SECURITY.md read on 2026-12-10 at commit 83d0afe. Full suite run on 2026-12-13: 832 of 838 pass, 4 fail, 2 skipped (see the case study).",
    "featured": 3,
    "highlights": [
      "Self-hostable and model-independent: hosted APIs or local Ollama and LM Studio, routed per step.",
      "Plans a change, edits a real Git repository through policy-filtered tools, runs verification, checkpoints with rollback.",
      "App Studio turns an idea into a blueprint, then builds it one verified milestone at a time."
    ]
  },
  {
    "slug": "selah",
    "title": "Selah",
    "status": "In development",
    "group": "active",
    "access": "Private team project",
    "period": null,
    "role": "Contributing engineer on AJ’s app",
    "domain": "Mobile engineering, conversational and voice features",
    "summary": "I work on AJ’s Selah app, an Expo and Supabase product for Bible reading, study, and guided practice.",
    "stack": [
      "React Native",
      "Expo Router",
      "TypeScript",
      "Supabase",
      "Jest",
      "Deno"
    ],
    "sections": [
      {
        "h": "Product surface",
        "p": [
          "The work spans onboarding, reading plans, journaling, community, reminders and subscriptions. The reported scope also includes a voice agent for guided practice."
        ]
      },
      {
        "h": "Engineering surface",
        "p": [
          "The project uses React Native, Expo Router, TypeScript and Supabase. Its package scripts include TypeScript checks, Jest tests, Deno validation and content validation."
        ]
      },
      {
        "h": "Walkthrough",
        "p": [
          "Trace how onboarding moves from a user response to saved progress, then discuss what needs to persist locally, what belongs in Supabase, and how to test recovery."
        ]
      }
    ],
    "sources": [],
    "notes": [],
    "provenance": "Team project. Described from my records with the product owner’s scope; not an app-store release.",
    "line": "Expo and Supabase app for Bible reading and guided practice, with a voice agent."
  },
  {
    "slug": "hall",
    "title": "The Hall",
    "status": "Research",
    "group": "research",
    "access": "Playable prototype on this site",
    "period": "2026",
    "role": "Independent research",
    "domain": "Interactive educational institution and spatial engine",
    "summary": "The Hall is my research platform for persistent AI systems, including memory, tool use, evaluation, and embodied interaction.",
    "stack": [
      "JavaScript modules",
      "Deterministic simulation"
    ],
    "sections": [
      {
        "h": "Current prototype",
        "p": [
          "ASI Console is a playable, deterministic browser simulation. You have five turns to balance model evaluation, oversight, and research capacity."
        ]
      },
      {
        "h": "Research question",
        "p": [
          "How can a system expose what it remembers, what it can change, and what evidence supports a decision before it takes action?"
        ]
      },
      {
        "h": "Where it is going",
        "p": [
          "The long-horizon design is a school with earned standing. Rooms open when a visitor demonstrates a skill, and the world is a projection of recorded capability, not of time spent. Current design work covers rooms with capability gates and in-browser test execution."
        ]
      },
      {
        "h": "Next experiment",
        "p": [
          "Give each memory entry provenance, record tool requests in an event log, and replay identical scenarios to measure which decisions change when evidence changes."
        ]
      }
    ],
    "sources": [
      {
        "kind": "page",
        "label": "Play ASI Console",
        "href": "console.html"
      },
      {
        "kind": "page",
        "label": "Engineering journal: Start with a simulation you can replay",
        "href": "journal.html"
      }
    ],
    "notes": [],
    "provenance": "ASI Console is playable on this site. Larger engine work is in private design records and is reported only.",
    "line": "Research platform for persistent AI: memory, tool use, evaluation. ASI Console is playable."
  },
  {
    "slug": "opportunity-desk",
    "title": "Opportunity Desk",
    "status": "Built",
    "group": "active",
    "access": "Private repository",
    "period": "2026",
    "role": "Independent: design and implementation",
    "domain": "Career acquisition and proposal pipeline",
    "summary": "A private review and proposal pipeline. Every opportunity moves through explicit, timestamped stages, and nothing is submitted without a human decision.",
    "stack": [
      "Next.js",
      "React",
      "TypeScript",
      "PostgreSQL (PGlite locally)",
      "PWA"
    ],
    "sections": [
      {
        "h": "Honest pipeline states",
        "p": [
          "Opportunities move through review, prepare, confirmed submission, viewed or responded, interview and won or lost. The first time each milestone happens is recorded once and never rewritten, and preparing a draft never counts as submitting it."
        ]
      },
      {
        "h": "Statistics that admit uncertainty",
        "p": [
          "Conversion is reported per submission cohort with Wilson 95% intervals, alongside a rolling 28-day response rate, so a handful of submissions cannot masquerade as a trend. Unknown fields stay unknown instead of being defaulted."
        ]
      },
      {
        "h": "Integration safety",
        "p": [
          "OAuth uses the authorization-code flow with PKCE and state; tokens are encrypted with AES-GCM. Notifications go through an outbox with a retry limit and provider idempotency, and contain a link to the private dashboard rather than cached content. It never sends outreach and does not call the proposal-submission API."
        ]
      }
    ],
    "sources": [],
    "notes": [],
    "provenance": "Private repository; README read on 2026-12-10 at commit 1de69be.",
    "line": "Timestamped review-and-proposal pipeline with Wilson-interval conversion stats."
  },
  {
    "slug": "petals-and-peril",
    "title": "Petals & Peril",
    "status": "Active development",
    "group": "active",
    "access": "Private repository",
    "period": "2026",
    "role": "Independent: design, scripting and tooling",
    "domain": "Procedural worldbuilding and game systems",
    "summary": "A co-op fantasy RPG modpack for Minecraft 1.20.1 on Forge, built for two players, extending the SUPERIOR RPG base pack with a story campaign and systems generated from code.",
    "stack": [
      "KubeJS",
      "JavaScript",
      "Node.js tooling",
      "Minecraft Forge 1.20.1"
    ],
    "sections": [
      {
        "h": "Places built by code",
        "p": [
          "No site is a pasted schematic. Locations are assembled by code from a shared kit of building pieces, and a world atlas places each one in a biome that fits it."
        ]
      },
      {
        "h": "Systems",
        "p": [
          "Quests are generated from source files. Enemy level is derived from distance, story progress and time, never from the player’s own level. Combat resolves through a single reaction formula fed by relic sets, gems, armor and skill trees."
        ]
      },
      {
        "h": "Verification harness",
        "p": [
          "A dry-run validator checks the opening chapter’s generated commands and quest keys before they reach a world. Node unit suites cover reaction decisions, class resources, stagger, flight endurance and relic-set thresholds, and in-game checks are logged with screenshots per test world."
        ]
      }
    ],
    "sources": [],
    "notes": [],
    "provenance": "Private repository; README and test log read on 2026-12-10. Test results are from the project’s log dated 2026-10-29 and were not rerun.",
    "line": "Co-op RPG modpack: code-generated places, generated quests, a test harness."
  },
  {
    "slug": "diaspora",
    "title": "Diaspora Protocol",
    "status": "Research",
    "group": "research",
    "access": "Bitcoin Core fork on GitHub",
    "period": null,
    "role": "Independent research",
    "domain": "Distributed systems and cryptography",
    "summary": "A distributed-systems and cryptography lab built on a fork of Bitcoin Core.",
    "stack": [
      "C++",
      "Bitcoin Core",
      "CMake"
    ],
    "sections": [
      {
        "h": "Why a real codebase",
        "p": [
          "A working fork of Bitcoin Core is a laboratory for consensus, peer networking and cryptographic primitives: a mature, adversarially tested system to read, run and modify, rather than a toy chain."
        ]
      },
      {
        "h": "Attribution",
        "p": [
          "The upstream code belongs to the Bitcoin Core contributors. My earlier production protocol work, from a Layer-1 founding team, is described under Blockchain & trading systems."
        ]
      }
    ],
    "sources": [
      {
        "kind": "repo",
        "label": "ya1-oa/diaspora-v1 (fork of Bitcoin Core)",
        "href": "https://github.com/ya1-oa/diaspora-v1"
      },
      {
        "kind": "page",
        "label": "Blockchain & trading systems",
        "href": "systems.html"
      }
    ],
    "notes": [],
    "provenance": "Public repository, a fork of Bitcoin Core. Authored changes have not yet been isolated, so none are claimed.",
    "line": "Consensus and cryptography lab on a Bitcoin Core fork."
  },
  {
    "slug": "aesthetify",
    "title": "Aesthetify",
    "status": "Delivered",
    "group": "earlier",
    "access": "Source on GitHub",
    "period": null,
    "role": "Storefront engineering",
    "domain": "Commerce engineering",
    "summary": "A React and TypeScript storefront built with Shopify Hydrogen, one of two headless Shopify deliveries alongside Lantereal.",
    "stack": [
      "Shopify Hydrogen (Remix)",
      "React",
      "TypeScript",
      "GraphQL Storefront API",
      "Sanity CMS",
      "Tailwind"
    ],
    "sections": [
      {
        "h": "Architecture",
        "p": [
          "Shopify is the source of truth for products and collections; Sanity is the source of truth for editorial content, and product pages are enhanced with content managed there. The repository documents deployment to a Linux VPS behind Nginx with GitHub Actions."
        ]
      }
    ],
    "sources": [
      {
        "kind": "repo",
        "label": "ya1-oa/aesthetify",
        "href": "https://github.com/ya1-oa/aesthetify"
      }
    ],
    "notes": [],
    "provenance": "Public repository. Delivery of Aesthetify and Lantereal is from the résumé record.",
    "line": "Headless Shopify storefront: Hydrogen, React, Sanity."
  },
  {
    "slug": "systems",
    "title": "Layer-1 & Secretariat",
    "status": "Shipped",
    "group": "earlier",
    "access": "Confidential employer",
    "period": "2017–2021",
    "role": "Founding engineer (both)",
    "domain": "C++, Rust & Python",
    "summary": "I helped take a Layer-1 protocol from design to a public multi-node testnet and separately built and operated a commercial Python trading platform.",
    "stack": [
      "C++",
      "Rust",
      "Python",
      "Nuitka",
      "Alchemy RPC"
    ],
    "sections": [
      {
        "h": "Layer-1 protocol",
        "p": [
          "On the founding engineering team, I worked on consensus design and implemented C++ peer networking, block validation, mempool, synchronization and reorganization logic. My Rust work included cryptography, deterministic serialization, key management and monitoring."
        ]
      },
      {
        "h": "Secretariat",
        "p": [
          "I owned architecture, deployment and licensing for a Python trading automation product used by paying subscribers. The engine integrated on-chain data through Alchemy RPC and used Nuitka for compiled distribution."
        ]
      },
      {
        "h": "Walkthrough",
        "p": [
          "Explain how competing heads trigger a chain reorganization, which state needs rollback, and where deterministic encoding matters. For Secretariat, trace what happens when upstream data goes stale."
        ]
      }
    ],
    "sources": [],
    "notes": [],
    "provenance": "From the résumé record. The Layer-1 employer and code are confidential.",
    "featured": 2,
    "highlights": [
      "Founding engineer on a Layer-1 chain, through a public multi-node testnet.",
      "C++ peer networking, validation, mempool, sync and chain reorganization. Rust cryptography and deterministic serialization.",
      "Secretariat: commercial Python trading automation for hundreds of paying subscribers. Architecture, licensing, deployment."
    ]
  },
  {
    "slug": "trading-lab",
    "title": "The Trading Lab",
    "status": "Delivered",
    "group": "earlier",
    "access": "",
    "period": null,
    "role": "Full-stack engineering",
    "domain": "Trading education",
    "summary": "React/TypeScript training workflows for paper trading, order entry, positions, P&L, and trade journaling, backed by Node.js and Redis.",
    "stack": [
      "React",
      "TypeScript",
      "Node.js",
      "Redis"
    ],
    "sources": [],
    "notes": [],
    "provenance": "From the résumé record.",
    "line": "Paper trading, order entry, positions and journaling in React and Node."
  },
  {
    "slug": "breach-lab",
    "title": "Breach Lab",
    "status": "Curriculum in design",
    "group": "research",
    "access": "",
    "period": null,
    "role": "Curriculum design",
    "domain": "Technical education",
    "summary": "A learning method for programming and defensive security built on staged independence: Study, Type, Assemble, Generate, Extend, Defend. Each stage removes support, and a room counts as passed only after delayed recall.",
    "stack": [
      "Curriculum",
      "Rubrics"
    ],
    "sources": [],
    "notes": [],
    "provenance": "A teaching method I have designed; no public lab is released yet.",
    "line": "A staged method for teaching programming and defensive security."
  },
  {
    "slug": "taskscribe",
    "title": "TaskScribe",
    "status": "Prototype",
    "group": "active",
    "access": "Private repository",
    "period": null,
    "role": "Independent",
    "domain": "Voice-to-task pipeline",
    "summary": "A voice-to-checklist prototype: audio notes are transcribed and turned into structured tasks, with a web app that owns the database and a stateless Python worker sharing one typed contract.",
    "stack": [
      "Next.js",
      "TypeScript",
      "FastAPI",
      "PostgreSQL",
      "Redis"
    ],
    "sources": [],
    "notes": [],
    "provenance": "Private repository; described from my records.",
    "line": "Audio notes to transcripts to structured tasks, across Next.js and Python."
  }
];

export const ARCHIVE = [
  {
    "slug": "lucid",
    "title": "LUCID",
    "status": "In design",
    "domain": "Game",
    "summary": "An original game, developed separately from CRYSTAL."
  },
  {
    "slug": "crystal",
    "title": "CRYSTAL",
    "status": "In design",
    "domain": "Game",
    "summary": "An original game, developed separately from LUCID."
  },
  {
    "slug": "wilted",
    "title": "WILTED",
    "status": "In design",
    "domain": "Narrative game",
    "summary": "A narrative game about layered realities, built around stealth and traversal."
  },
  {
    "slug": "audrey",
    "title": "Audrey",
    "status": "In revision",
    "domain": "Fiction",
    "summary": "A novel. The first book is written and in its second draft."
  },
  {
    "slug": "agency",
    "title": "Agency",
    "status": "In design",
    "domain": "Apparel and play",
    "summary": "A motorsport-inspired apparel line paired with an alternate-reality game."
  },
  {
    "slug": "steamweaver",
    "title": "Steamweaver",
    "status": "Prototype",
    "domain": "Educational RPG",
    "summary": "An educational RPG built around a small glyph language that players learn to read and write. A playable commission runs inside The Hall prototype."
  },
  {
    "slug": "melaninos",
    "title": "MelaninOS",
    "status": "In design",
    "domain": "Operating-system concept",
    "summary": "",
    "hidden": true
  },
  {
    "slug": "akan-os",
    "title": "Akan-OS",
    "status": "In design",
    "domain": "Operating-system concept",
    "summary": "",
    "hidden": true
  },
  {
    "slug": "twi-lambda",
    "title": "TWI-λ",
    "status": "In design",
    "domain": "Language concept",
    "summary": "",
    "hidden": true
  }
];
