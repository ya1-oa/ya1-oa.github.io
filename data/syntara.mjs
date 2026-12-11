// Syntara architecture, condensed from the repository's own documentation
// (ARCHITECTURE.md, SKILLVM_ARCHITECTURE.md, MODEL_PROVIDERS.md, TESTING.md,
// tools/forge-dch/README.md, SECURITY.md) at commit 83d0afe.
// Rendered as syntara.html and as ~/work/syntara/architecture/ in the terminal.

export const SYNTARA = {
  title: 'Syntara',
  tagline: 'A self-hostable, model-independent software engineering platform.',
  pitch: 'Connect any model, describe one change, and get back a real diff, real verification, an independent review and a commit you can roll back. One Node process. Zero runtime dependencies.',
  facts: [
    ['runtime', 'Node 24, TypeScript run by type stripping, no server build'],
    ['dependencies', '0 at runtime'],
    ['storage', 'SQLite (WAL) + one Git repository per project'],
    ['models', 'Anthropic, OpenAI, Gemini, OpenRouter, Ollama, LM Studio, llama.cpp, vLLM, any OpenAI-compatible'],
    ['client', 'React SPA built by Vite, served by the same process']
  ],
  chapters: [
    {
      id: 'shape', title: 'Shape',
      body: ['One process serves the platform API and UI on :3000. Running apps get their own ports (:4100–4119) and local hosting runs on :3100, so generated JavaScript never shares an origin with platform sessions.'],
      diagram: [
        'browser ──HTTP/SSE──▶ :3000  platform API + UI',
        '                        │',
        '                        ├─ auth · workspaces · projects',
        '                        ├─ model gateway ──────────▶ provider APIs',
        '                        ├─ task engine',
        '                        │    ├─ skill registry + checks',
        '                        │    ├─ context compiler',
        '                        │    ├─ agent loop + tools',
        '                        │    ├─ verification',
        '                        │    └─ post-verification policy',
        '                        ├─ runtime supervisor ─────▶ :4100–4119  (one port per app)',
        '                        └─ deploy service ─────────▶ :3100       (local hosting, GitHub export)',
        '',
        'data/  forge.db (SQLite, WAL) · projects/<id>/repo (git) · deployments/<project>/<version>/'
      ]
    },
    {
      id: 'lifecycle', title: 'One task, end to end',
      states: ['queued', 'analyzing', 'planning', 'awaiting approval', 'executing', 'verifying', 'repairing', 'reviewing', 'completed'],
      steps: [
        [0, 'Snapshot', 'Uncommitted work is committed first, so the task diff is exactly the agent’s change.'],
        [1, 'Skill selection', 'Deterministic: keywords in the intent, the project stack and always-on skills. At most five instruction bodies enter the prompt.'],
        [1, 'Context compilation', 'File tree, anchor files, ranked excerpts, git log and earlier outcomes inside a 12k-token budget. Every item records why it was included; anything cut is listed as omitted.'],
        [2, 'Planning', 'The planning model writes a structured spec: requirements, acceptance criteria, steps and risk. Optional human approval resumes from the persisted plan without re-planning.'],
        [4, 'Execution', 'The implementation model emits one JSON action per turn: list, read, write, replace, search, run, finish. Paths are validated, commands policy-filtered, written files locked to the task. 30 steps; three protocol failures abort.'],
        [5, 'Verification', 'Real stack commands (install, build, typecheck, lint, test), static reference checks and executable skill checks. Browser E2E is reported as unsupported rather than skipped silently.'],
        [6, 'Policy', 'Repair (up to two rounds of 12 steps), complete, partial or fail. Partial completion is reported honestly.'],
        [7, 'Independent review', 'A separate model sees only the spec, the diff and the verification result.'],
        [8, 'Checkpoint', 'A commit with Forge-Task and Verification trailers. A failed task leaves changes uncommitted with a Discard action.']
      ],
      body: ['Every step is a persisted event streamed over SSE; reconnecting clients replay from the database. Tasks running during a restart become interrupted and can be resumed. Tasks are serialised per project, and human edits use optimistic concurrency (409 on a stale write, 423 on a locked file).']
    },
    {
      id: 'models', title: 'Model gateway',
      body: [
        'Every provider implements one adapter interface (list models, chat). Keys are encrypted with AES-256-GCM and never reach the browser, logs, prompts or generated apps.',
        'Local runtimes are detected on workspace creation and connected in the background. The recommended model is scored: native tool support +4, coding model +3, instruct +1, already loaded +1, reasoning −1; embedding models are never chosen.',
        'A measured failure shaped the design: through Ollama’s OpenAI-compatible endpoint, a 9,000-token prompt was silently processed as 2,050 tokens, losing the system prompt. Syntara uses the native API with an explicit context window, and every call compares the server’s reported prompt tokens with its own estimate, failing loudly if less than half was processed.',
        'Tool calls use native tool APIs where available and fall back to a JSON text protocol that works on any model, including small local ones. Tool calls written as text by models that ignore the tool API are recovered and recorded.'
      ]
    },
    {
      id: 'skillvm', title: 'SkillVM',
      body: [
        'Skills are instruction packages loaded like virtual memory. Canonical archives are pinned with a SHA-256 per file and checked at load. SKILL.md files are split at headings into lossless pages, and a per-call token budget decides what enters active context.',
        'read_skill pages through any skill in auto, index, critical, page or full-scan mode. Every response, including its continuation calls, fits the budget, and a cursor detects a changed source instead of mixing versions.',
        'Trust comes from the tool, not the text: only results produced by the engine’s own read_skill branch are trusted. A repository file that merely starts with the skill label gets no privileges, and a test proves it.'
      ],
      diagram: [
        'L3  canonical archives   pinned commits, SHA-256 per file',
        'L2  indexed pages        lossless sections and pages',
        'L1  compiled state       (planned)',
        'L0  active context       budgeted assembly per call'
      ]
    },
    {
      id: 'verification', title: 'Tests that cannot lie',
      body: [
        'A hygiene suite scans every test file on each run and fails on a test case with no assertion, on unconditional success such as `|| true`, on empty catch blocks, and on skips without a stated reason. Each guard was red-checked by planting a violating file.',
        'The deterministic test model marks every result `live: false`, and the UI shows a TEST MODE badge wherever it was used. Unimplemented features are shown disabled with the reason, never as working screens.'
      ]
    },
    {
      id: 'dch', title: 'forge-dch: engineering memory',
      body: [
        'A zero-dependency development continuity harness that keeps requirements, decisions, verification evidence, blockers and next actions in versioned JSON, so any agent or human can resume exactly where work stopped.',
        'Implemented is not verified: a requirement becomes verified only after an executed, passing run, and goes stale when its linked files change. A backend without a connected frontend is incomplete by construction. Release gates re-run checks before a milestone is declared.'
      ]
    },
    {
      id: 'decisions', title: 'Decisions',
      adrs: [
        ['Type-stripped TypeScript, no framework', 'Less supply-chain surface, instant start, identical code in dev and Docker.'],
        ['SQLite, not Postgres', 'Zero-ops, single file, online backups. Postgres behind the same queries when hosting goes multi-node.'],
        ['JSON text tool protocol as the baseline', 'Identical behaviour on every provider, including local models with no tool API.'],
        ['Serialise tasks per project', 'Correct and conflict-free; worktrees arrive with concurrent tasks.'],
        ['Policy-filtered host processes', 'Runs anywhere for a trusted team. Container isolation is a hard blocker before any untrusted use.'],
        ['Previews on separate ports', 'Separate origins isolate generated code from platform sessions.'],
        ['No hardcoded pricing', 'A wrong number is worse than “unpriced”.'],
        ['Disabled, not faked', 'Every enabled control has to be real.']
      ]
    }
  ]
};
