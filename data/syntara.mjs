// Syntara, as built. Condensed from the repository at commit 83d0afe: ARCHITECTURE.md,
// SKILLVM_ARCHITECTURE.md, MODEL_PROVIDERS.md, TESTING.md, DESIGN.md, tools/forge-dch/README.md
// and the module headers of server/confluence/* and server/skills/*.
// Rendered as syntara.html (a 3D Constellation flight) and as ~/work/syntara/architecture/.
//
// The chapters are the architecture; RUN (below) is one recorded run that the page replays.

export const SYNTARA = {
  title: 'Syntara',
  tagline: 'From idea to engineered software.',
  pitch: 'A self-hostable, model-independent engineering platform. Connect any model, describe one change, and get back a real diff, real verification, an independent review and a commit you can roll back.',
  facts: [
    ['runtime', 'One Node 24 process, TypeScript by type stripping'],
    ['dependencies', '0 at runtime'],
    ['storage', 'SQLite (WAL) + a Git repository per project'],
    ['skills', '15 built-in · 553 imported from 15 repositories']
  ],
  chapters: [
    {
      id: 'ascent', title: 'The Ascent',
      body: [
        'Syntara’s interface is a universe: stars at three depths, a distant galaxy, a GLSL planet with a moon on its orbit. It never reloads between destinations, so moving through the product reads as changing position.',
        'The mark is five stars, A → B → C → D → E. D is the objective, drawn as a four-point anchor; the others are capabilities, and the lines are the infrastructure that makes them reachable.'
      ],
    },
    {
      id: 'shape', title: 'One process',
      body: ['The platform API and UI run on :3000. Every running app gets its own port in :4100–4119 and local hosting runs on :3100, so generated JavaScript never shares an origin with platform sessions.'],
      diagram: [
        'browser ──HTTP/SSE──▶ :3000  platform API + UI',
        '                        ├─ auth · workspaces · projects',
        '                        ├─ model gateway ──────▶ provider APIs',
        '                        ├─ task engine ─ skills · context · agent loop · verify · policy',
        '                        ├─ Confluence kernel ─ contract · topology · execution graph',
        '                        ├─ runtime supervisor ─▶ :4100–4119',
        '                        └─ deploy service ─────▶ :3100',
        'data/  forge.db (SQLite, WAL) · projects/<id>/repo (git) · deployments/'
      ],
    },
    {
      id: 'confluence', title: 'Confluence',
      body: [
        'The dispatch kernel. Trusted, deterministic code compiles intent into a versioned TaskContract, picks the simplest sufficient topology from eight, then builds and validates an execution graph whose nodes move through compare-and-swap state transitions, so a crash leaves an honest record.',
        'Ten faculties are versioned, model-independent kinds of reasoning with strict signatures: tools, permissions and write scope are declared, never self-granted. Five run in every model task: Quill, Axiom, Weaver, Verity and Mend.',
        'Two read-only specialists analyse the same contract in separate contexts. Reconciliation is deterministic: the contract outranks every specialist, mandatory beats optional, and two conflicting mandatory positions block until a person decides.'
      ],
      topologies: ['ZERO_MODEL', 'SINGLE', 'SINGLE_MULTI_SKILL', 'SPECIALIST_SEQUENCE', 'PARALLEL_FORK_JOIN', 'INDEPENDENT_REVIEW', 'ISOLATED_EXPERIMENT', 'HUMAN_GATE'],
      constellation: {
        kind: 'faculties',
        faculties: [
          ['Quill', 'knowledge', true], ['Axiom', 'structure', true], ['Weaver', 'synthesis', true], ['Verity', 'evidence', true], ['Mend', 'repair', true],
          ['Gwen', 'imagination', true], ['Morrow', 'anticipation', false], ['Tinker', 'experiment', false], ['Cadence', 'coherence', false], ['Warden', 'integrity', false]
        ],
        path: ['Quill', 'Axiom', 'Weaver', 'Verity', 'Checkpoint']
      }
    },
    {
      id: 'lifecycle', title: 'One task, end to end',
      states: ['queued', 'analyzing', 'planning', 'awaiting approval', 'executing', 'verifying', 'repairing', 'reviewing', 'completed'],
      steps: [
        [0, 'Snapshot', 'Uncommitted work is committed first, so the task diff is exactly the agent’s change.'],
        [1, 'Context', 'File tree, anchor files, ranked excerpts and earlier outcomes inside a 12k-token budget. Every item records why it was included.'],
        [2, 'Plan', 'A structured spec: requirements, acceptance criteria, steps and risk. Optional human approval resumes from the persisted plan.'],
        [4, 'Execute', 'One JSON action per turn. Paths validated, commands policy-filtered, written files locked to the task.'],
        [5, 'Verify', 'Real install, build, typecheck, lint and test, plus executable skill checks.'],
        [6, 'Repair', 'Failures feed back for up to two rounds; partial completion is reported as partial.'],
        [7, 'Review', 'A separate model sees only the spec, the diff and the verification result.'],
        [8, 'Checkpoint', 'A commit with Forge-Task and Verification trailers, and a rollback point.']
      ],
      body: ['Every step is a persisted event streamed over SSE. Tasks interrupted by a restart can be resumed.'],
    },
    {
      id: 'skills', title: 'Multi-skill selection',
      body: [
        '568 skills: 15 written for Syntara and 553 imported from 15 repositories at pinned commits. A task gets a few, chosen from its intent, stack and failures.',
        'Selection is deterministic: task facets from an intent classifier (no single word decides), each skill’s declared facet weights, stacks and negative criteria, lexical relevance to its headings, repository signals and the budget. Each strongly needed facet reserves its best skill.',
        'Assembly loads whole sections, critical first, inside a per-call budget that leaves the escalation reserve untouched. Nothing is cut mid-section; what does not fit is listed with its size and served by read_skill.'
      ],
      builtin: ['accessibility-enforcement', 'anti-slop-design-review', 'architecture-planning', 'auth-audit', 'data-modeling', 'deployment-readiness-audit', 'independent-implementation-review', 'regression-prevention', 'repository-analysis', 'requirements-compiler', 'root-cause-investigation', 'secrets-detection', 'surgical-code-editing', 'syntara-brand', 'test-driven-implementation'],
    },
    {
      id: 'skillvm', title: 'SkillVM',
      body: [
        'Skills are paged like virtual memory. L3 is the canonical archive, pinned with a SHA-256 per file. L2 is lossless pages, split at headings. L0 is residency: which pages a task holds, persisted so a restart knows what to read again.',
        'The SIR compiler turns a skill into operational instructions, each mapped to its exact byte range, and reports its own coverage. Instructions become the Obligation Ledger, which survives compaction and restarts. Reading a rule is never proof it was met: only a check’s real result marks it satisfied.',
        'A SkillFault fires when a needed page is not resident. Each one is classified (absent, evicted, reference, skill not loaded or pagination) and is either resolved or refused as a loop or as over budget. Execution runs NATIVE_FULL when a skill fits, VIRTUALIZED_FIDELITY with global rules pinned when it does not, or COMPILED_CAPABILITY when an approved check exists.'
      ],
      diagram: [
        'L3  canonical archive    pinned commits · SHA-256 per file · content-addressed cache',
        'L2  pages                lossless sections · stable identity by content hash',
        'L1  compiled state       SIR · obligations',
        'L0  residency            budgeted per call · persisted per task',
        '',
        'fault ─▶ classify ─▶ resolve | refused-loop | refused-budget'
      ],
    },
    {
      id: 'models', title: 'Model gateway',
      body: [
        'One adapter interface for every provider. Keys are AES-256-GCM encrypted and never reach the browser, logs, prompts or generated apps. Local runtimes are detected and scored (native tools +4, coding +3, instruct +1, loaded +1, reasoning −1).',
        'A measured failure shaped the design: Ollama’s OpenAI-compatible endpoint silently processed a 9,000-token prompt as 2,050 tokens. Syntara uses the native API with an explicit context window and fails loudly when a server processes less than half of what was sent.'
      ],
    },
    {
      id: 'dch', title: 'forge-dch',
      body: [
        'A zero-dependency development continuity harness: requirements, decisions, evidence, blockers and next actions in versioned JSON, so any agent or person can resume exactly where work stopped.',
        'Implemented is not verified. A requirement is verified only by an executed, passing run, and goes stale when its linked files change. Release gates re-run their checks before a milestone is declared. A test suite also fails on any test with no assertion, unconditional success or an unexplained skip.'
      ],
    },
    {
      id: 'decisions', title: 'Decisions',
      adrs: [
        ['Type-stripped TypeScript, no framework', 'Less supply-chain surface, instant start, identical code in dev and Docker.'],
        ['SQLite, not Postgres', 'Zero-ops and one file; Postgres behind the same queries when hosting goes multi-node.'],
        ['A text tool protocol as the baseline', 'Works on every provider, including local models with no tool API.'],
        ['Serialise tasks per project', 'Correct and conflict-free until concurrent tasks need worktrees.'],
        ['Previews on separate ports', 'Separate origins isolate generated code from platform sessions.'],
        ['Disabled, not faked', 'Every enabled control has to be real.']
      ],
    }
  ]
};

// One recorded run, from Syntara's own Execution console and Signals log
// (design audit, 2026-12-10). It ran against the deterministic test model, and the page says
// so. Rows with a time are the Signals log, verbatim. Rows marked `console` or `graph` are the
// console header and the execution graph's node captions, which carry no time of their own.
export const RUN = {
  project: 'Corner Bakery site',
  id: '8a737927',
  objective: 'Add an opening hours section to the home page',
  mode: 'test model (forge-test-script)',
  strategy: 'SPECIALIST_SEQUENCE · INDEPENDENT_REVIEW',
  dispatch: 'SPECIALIST_SEQUENCE + INDEPENDENT_REVIEW: the simplest admissible plan (4 workers, 1 writer)',
  totals: [['elapsed', '695 ms'], ['model calls', '6'], ['tokens in / out', '7,018 / 376'], ['tool calls', '4'], ['checks', '12 pass · 0 fail'], ['cost', 'unpriced']],
  topologies: ['ZERO_MODEL', 'SINGLE', 'SINGLE_MULTI_SKILL', 'SPECIALIST_SEQUENCE', 'PARALLEL_FORK_JOIN', 'INDEPENDENT_REVIEW', 'ISOLATED_EXPERIMENT', 'HUMAN_GATE'],
  chosen: ['SPECIALIST_SEQUENCE', 'INDEPENDENT_REVIEW'],
  nodes: [
    { id: 'quill', name: 'Quill', faculty: 'knowledge', result: 'succeeded' },
    { id: 'axiom', name: 'Axiom', faculty: 'structure', result: 'succeeded · 1 call' },
    { id: 'weaver', name: 'Weaver', faculty: 'synthesis', result: 'succeeded · 4 calls' },
    { id: 'verify', name: 'Verity', faculty: 'evidence · verify', result: 'succeeded' },
    { id: 'mend', name: 'Mend', faculty: 'repair', result: 'skipped' },
    { id: 'review', name: 'Verity', faculty: 'evidence · review', result: 'succeeded · 1 call' },
    { id: 'checkpoint', name: 'Checkpoint', faculty: '', result: 'succeeded' }
  ],
  checks: { passed: 6, failed: 0, skipped: 0, unsupported: 1, notApplicable: 5 },
  skills: { total: 568, considered: 158, activated: 'independent-implementation-review', tokens: '130 of 4,000' },
  phases: [
    { id: 'contract', title: 'Contract', focus: null,
      log: [['', 'console', 'Corner Bakery site · run 8A737927'], ['', 'console', 'Add an opening hours section to the home page']],
      note: 'Confluence compiles the request into a versioned TaskContract before any model is called.' },
    { id: 'dispatch', title: 'Dispatch', focus: 'topologies',
      log: [['', 'console', 'Strategy SPECIALIST_SEQUENCE · INDEPENDENT_REVIEW'], ['', 'console', 'Confluence dispatch: SPECIALIST_SEQUENCE + INDEPENDENT_REVIEW: the simplest admissible plan (4 workers, 1 writer)']],
      note: 'Eight topologies are checked for eligibility and ranked by an explicit rule table. Two compose this run.' },
    { id: 'quill', title: 'Quill', focus: 'quill',
      log: [['', 'graph', 'Quill succeeded']],
      note: 'Knowledge: locate and compile the skills and project files the task needs. No model call.' },
    { id: 'axiom', title: 'Axiom', focus: 'axiom',
      log: [['', 'graph', 'Axiom succeeded · 1 call']],
      note: 'Structure: what must change, in which files, in what order.' },
    { id: 'weaver', title: 'Weaver', focus: 'weaver',
      log: [['', 'graph', 'Weaver succeeded · 4 calls']],
      note: 'The only writer. It turns the plan into a scoped patch through policy-filtered tools.' },
    { id: 'verify', title: 'Verity, pass 1: verify', focus: 'verify',
      log: [
        ['03:01:45 PM', 'verification.completed', 'Verification passed (6 passed, 0 failed, 0 skipped, 1 unsupported, 5 not applicable)'],
        ['03:01:45 PM', 'obligation.updated', 'Obligations updated: 4 satisfied'],
        ['03:01:45 PM', 'decision.recorded', 'Policy decision: complete — All executed checks passed'],
        ['03:01:45 PM', 'node.transition', 'Verity / verify / 8a73 — verify succeeded'],
        ['03:01:45 PM', 'node.transition', 'Mend — repair skipped']],
      note: 'Verity is the evidence faculty. Its first pass runs real checks, not a model’s opinion. Nothing failed, so Mend, the repair branch, never ran.' },
    { id: 'review', title: 'Verity, pass 2: review', focus: 'review',
      log: [
        ['03:01:45 PM', 'skill.considered', '158 skills considered for review'],
        ['03:01:45 PM', 'skill.activated', '1 skill activated for review: independent-implementation-review (130 of 4,000 tokens)'],
        ['03:01:45 PM', 'obligation.updated', '1 obligation recorded from review’s skills (7 blocking of 15)'],
        ['03:01:45 PM', 'skill.mode', 'Execution modes for review: independent-implementation-review native full'],
        ['03:01:45 PM', 'page.loaded', '1 page resident (+173 tokens)'],
        ['03:01:45 PM', 'model.request', 'review request to test / forge-test-script: 609 in, 35 out, 2 ms (test mode)'],
        ['03:01:45 PM', 'review.completed', 'Independent review: approve']],
      note: 'The same faculty runs a second, independent pass that sees only the spec, the diff and the evidence. 158 skills were considered and one was loaded, one page of it.' },
    { id: 'checkpoint', title: 'Checkpoint', focus: 'checkpoint',
      log: [
        ['03:01:46 PM', 'artifact.produced', 'Checkpoint commit 1d25210971'],
        ['03:01:46 PM', 'execution.completed', 'Run completed'],
        ['03:01:46 PM', 'node.transition', 'Checkpoint — checkpoint succeeded']],
      note: 'A commit with its verification attached, and a rollback point.' }
  ]
};

// Where the 568 skills come from: Syntara's 15 built-in skills, and the 553 imported ones counted
// by upstream repository, from skills/manifests/upstream.json at commit 83d0afe.
export const SKILL_SOURCES = {
  builtin: SYNTARA.chapters.find(c => c.id === 'skills').builtin,
  upstream: [
    ['affaan-m/ECC', 331], ['mattpocock/skills', 39], ['storybookjs/storybook', 31], ['getsentry/skills', 30],
    ['LemonFace0309/charles-skills', 25], ['emilkowalski/skills', 20], ['anthropics/skills', 18], ['Fission-AI/OpenSpec', 17],
    ['obra/superpowers', 15], ['Jakeschincariol/instagram-agent-skill', 13], ['OpenHands/OpenHands', 8], ['github/spec-kit', 2],
    ['vercel-labs/agent-skills', 2], ['adobe/react-spectrum', 1], ['pbakaus/impeccable', 1]
  ]
};

// The model gateway's providers, from MODEL_PROVIDERS.md at commit 83d0afe. The recorded run
// used the deterministic test provider.
export const PROVIDERS = {
  cloud: ['OpenRouter', 'OpenAI', 'Anthropic', 'Google Gemini'],
  local: ['Ollama', 'LM Studio', 'llama.cpp server', 'vLLM server'],
  custom: 'Custom OpenAI-compatible',
  test: 'test / forge-test-script'
};
