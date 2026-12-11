// Command interpreter. Parses a line, dispatches to a registry, returns structured output.
//
// Output is data, never markup: each line is an array of segments
//   { text, tone?, href?, cmd? }
// where `href` renders as a link and `cmd` as a button that runs that command line.
// The UI writes `text` with textContent only, so no input can become HTML.
//
// Effects are side effects the UI performs after a command: clear, launch, navigate, exit.

import { normalize, resolve, list, join } from './vfs.mjs';

export const MAX_LINE = 512;

/** Split a line into words. Supports '…', "…" and backslash escapes. */
export function tokenize(line) {
  const tokens = [];
  let cur = '', quote = null, started = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
      else if (ch === '\\' && quote === '"' && i + 1 < line.length) cur += line[++i];
      else cur += ch;
    } else if (ch === '"' || ch === "'") { quote = ch; started = true; }
    else if (ch === '\\' && i + 1 < line.length) { cur += line[++i]; started = true; }
    else if (/\s/.test(ch)) { if (started) { tokens.push(cur); cur = ''; started = false; } }
    else { cur += ch; started = true; }
  }
  if (quote) return { tokens: [], error: `unterminated ${quote === '"' ? 'double' : 'single'} quote` };
  if (started) tokens.push(cur);
  return { tokens, error: null };
}

/** Split on `;` outside quotes, so `cd work; ls` runs two commands. */
export function splitSequence(line) {
  const parts = [];
  let cur = '', quote = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) { if (ch === quote) quote = null; cur += ch; }
    else if (ch === '"' || ch === "'") { quote = ch; cur += ch; }
    else if (ch === '\\' && i + 1 < line.length) { cur += ch + line[++i]; }
    else if (ch === ';') { parts.push(cur); cur = ''; }
    else cur += ch;
  }
  parts.push(cur);
  return parts.map(p => p.trim()).filter(Boolean);
}

/** Separate `-abc` style flags from positional arguments. `--` ends flags. */
export function parseFlags(args) {
  const flags = new Set();
  const rest = [];
  let done = false;
  for (const a of args) {
    if (!done && a === '--') done = true;
    else if (!done && /^-[a-zA-Z]+$/.test(a)) for (const f of a.slice(1)) flags.add(f);
    else rest.push(a);
  }
  return { flags, rest };
}

export function createShell({ root, home, commands, user = 'yakir', host = 'meridian' }) {
  const registry = new Map(commands.map(c => [c.name, c]));
  for (const c of commands) for (const a of c.aliases ?? []) registry.set(a, c);
  const state = { cwd: home, history: [] };

  function display(path) {
    if (path === home) return '~';
    if (path.startsWith(home + '/')) return '~' + path.slice(home.length);
    return path;
  }

  function prompt() {
    return `${user}@${host}:${display(state.cwd)}$`;
  }

  function runOne(line, out, effects) {
    const { tokens, error } = tokenize(line);
    if (error) { out.push([{ text: `meridian: ${error}`, tone: 'error' }]); return; }
    if (tokens.length === 0) return;
    const [name, ...args] = tokens;
    if (name.includes('|') || args.some(a => a === '|' || a === '>' || a === '>>')) {
      out.push([{ text: 'meridian: pipes and redirection are not part of this shell. Try `help`.', tone: 'error' }]);
      return;
    }
    const cmd = registry.get(name);
    if (!cmd) {
      out.push([{ text: `meridian: command not found: ${name}`, tone: 'error' }], [{ text: 'Type ' }, { text: 'help', cmd: 'help' }, { text: ' for the command list.' }]);
      return;
    }
    const ctx = {
      root, home, state, registry,
      abs: p => normalize(state.cwd, p, home),
      lookup: p => resolve(root, normalize(state.cwd, p, home)),
      display,
      print: (...segments) => out.push(segments.map(s => (typeof s === 'string' ? { text: s } : s))),
      error: text => out.push([{ text, tone: 'error' }]),
      effect: e => effects.push(e)
    };
    cmd.run(args, ctx);
  }

  function exec(input) {
    const line = String(input ?? '').slice(0, MAX_LINE);
    const out = [];
    const effects = [];
    const trimmed = line.trim();
    if (trimmed) {
      if (state.history.at(-1) !== trimmed) state.history.push(trimmed);
      if (state.history.length > 200) state.history.shift();
    }
    for (const part of splitSequence(line)) runOne(part, out, effects);
    return { lines: out, effects };
  }

  /** Tab completion. Returns { line, options } where `line` is the completed input. */
  function complete(input) {
    const line = String(input ?? '');
    const m = line.match(/^(.*?)(\S*)$/);
    const before = m[1];
    const word = m[2];
    const isCommand = before.trim() === '' || /;\s*$/.test(before);
    let options;
    if (isCommand) {
      options = [...new Set(commands.map(c => c.name))].filter(n => n.startsWith(word)).sort();
    } else {
      const slash = word.lastIndexOf('/');
      const dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
      const stem = slash >= 0 ? word.slice(slash + 1) : word;
      const node = resolve(root, normalize(state.cwd, dirPart || '.', home));
      options = list(node, { all: stem.startsWith('.') })
        .filter(n => n.name.startsWith(stem))
        .map(n => dirPart + n.name + (n.type === 'dir' ? '/' : ''));
    }
    if (options.length === 0) return { line, options };
    let common = options[0];
    for (const o of options) while (!o.startsWith(common)) common = common.slice(0, -1);
    const single = options.length === 1;
    const tail = single && !common.endsWith('/') ? ' ' : '';
    return { line: before + (common.length > word.length || single ? common + tail : word), options: single ? [] : options };
  }

  return { exec, complete, prompt, state, display, registry, home, root, join };
}
