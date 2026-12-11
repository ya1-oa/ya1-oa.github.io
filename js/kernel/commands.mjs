// Command registry. Each command: { name, aliases?, summary, usage, run(args, ctx) }.
// Commands only read the virtual filesystem and the manifest. They never evaluate input.

import { list, join, treeLines, walkFiles, countNodes } from './vfs.mjs';
import { parseFlags } from './shell.mjs';
import { LAUNCHERS } from './tree.mjs';

const URL_RE = /(https?:\/\/[^\s)]+|mailto:[^\s)]+|\b[\w-]+\.html(?:#[\w-]+)?\b|\b[\w-]+\.pdf\b)/g;

// Turn URLs and page names inside plain text into link segments.
export function linkify(text, tone) {
  const segs = [];
  let last = 0;
  for (const m of text.matchAll(URL_RE)) {
    if (m.index > last) segs.push({ text: text.slice(last, m.index), tone });
    segs.push({ text: m[0], href: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length || segs.length === 0) segs.push({ text: text.slice(last), tone });
  return segs;
}

function toneFor(line) {
  if (/^#{2} /.test(line)) return 'heading';
  if (/^─+$/.test(line)) return 'dim';
  return undefined;
}

// Pad to a column width, always leaving at least one space.
const pad = (s, n) => { const t = String(s ?? ''); return t.length >= n ? t + ' ' : t.padEnd(n); };
const narrow = ctx => (ctx.state.columns ?? 120) < 72;

export function createCommands(m) {
  const { SITE, PROJECTS, ARCHIVE, EXPERIENCE, SERVICES } = m;

  const commands = [
    {
      name: 'help', aliases: ['man', '?'], summary: 'list commands, or explain one', usage: 'help [command]',
      run(args, ctx) {
        if (args[0]) {
          const c = ctx.registry.get(args[0]);
          if (!c) return ctx.error(`help: no such command: ${args[0]}`);
          ctx.print({ text: c.usage, tone: 'accent' });
          ctx.print(c.summary + '.');
          if (c.detail) for (const d of c.detail) ctx.print({ text: d, tone: 'dim' });
          return;
        }
        ctx.print({ text: 'Commands. Click a name or type it. Tab completes, ↑/↓ recall history.', tone: 'dim' });
        const seen = new Set();
        for (const c of ctx.registry.values()) {
          if (seen.has(c)) continue;
          seen.add(c);
          ctx.print({ text: pad(c.name, 10), cmd: c.name, tone: 'accent' }, c.summary);
        }
      }
    },
    {
      name: 'ls', summary: 'list a directory', usage: 'ls [-l] [-a] [path…]',
      detail: ['-l shows each project’s stage and evidence level.', '-a includes hidden entries.'],
      run(args, ctx) {
        const { flags, rest } = parseFlags(args);
        const targets = rest.length ? rest : ['.'];
        targets.forEach((t, i) => {
          const node = ctx.lookup(t);
          const abs = ctx.abs(t);
          if (!node) return ctx.error(`ls: ${t}: no such file or directory`);
          if (node.type === 'file') return ctx.print({ text: node.name, cmd: `cat ${abs}` });
          if (targets.length > 1) ctx.print({ text: `${ctx.display(abs)}:`, tone: 'dim' });
          const kids = list(node, { all: flags.has('a') });
          if (!kids.length) ctx.print({ text: '(empty)', tone: 'dim' });
          for (const k of kids) {
            const p = join(abs, k.name);
            const name = k.type === 'dir'
              ? { text: k.name + '/', cmd: `cd ${p}; ls`, tone: 'dir' }
              : { text: k.name, cmd: k.meta?.launch ? `launch ${k.meta.launch}` : `cat ${p}` };
            if (flags.has('l')) {
              const meta = k.type === 'dir' ? `${pad('d', 2)}${pad('', 12)}${pad('', 13)}` : `${pad('-', 2)}${pad(k.meta?.stage ?? '', 12)}${pad(k.meta?.evidence ?? '', 13)}`;
              ctx.print({ text: meta, tone: 'dim' }, name);
            } else ctx.print(name);
          }
          if (i < targets.length - 1) ctx.print('');
        });
      }
    },
    {
      name: 'cd', summary: 'change directory', usage: 'cd [path | ~ | -]',
      run(args, ctx) {
        const target = args[0] === '-' ? (ctx.state.prev ?? ctx.state.cwd) : (args[0] ?? '~');
        const abs = ctx.abs(target);
        const node = ctx.lookup(target);
        if (!node) return ctx.error(`cd: ${args[0]}: no such directory`);
        if (node.type !== 'dir') return ctx.error(`cd: ${args[0]}: not a directory. Try: cat ${args[0]}`);
        ctx.state.prev = ctx.state.cwd;
        ctx.state.cwd = abs;
      }
    },
    {
      name: 'pwd', summary: 'print the working directory', usage: 'pwd',
      run(_, ctx) { ctx.print(ctx.state.cwd); }
    },
    {
      name: 'cat', summary: 'print a file', usage: 'cat <file…>',
      run(args, ctx) {
        if (!args.length) return ctx.error('cat: which file? Try: ls');
        for (const a of args) {
          const node = ctx.lookup(a);
          if (!node) { ctx.error(`cat: ${a}: no such file`); continue; }
          if (node.type === 'dir') { ctx.error(`cat: ${a}: is a directory. Try: ls ${a}`); continue; }
          for (const line of node.content.replace(/\n$/, '').split('\n')) ctx.print(...linkify(line, toneFor(line)));
          if (node.meta?.launch) ctx.print({ text: '→ ', tone: 'dim' }, { text: `launch ${node.meta.launch}`, cmd: `launch ${node.meta.launch}` });
          else if (node.meta?.href) ctx.print({ text: '→ ', tone: 'dim' }, { text: `open ${node.meta.href}`, href: node.meta.href });
        }
      }
    },
    {
      name: 'tree', summary: 'draw the directory tree', usage: 'tree [path]',
      run(args, ctx) {
        const t = args[0] ?? '.';
        const node = ctx.lookup(t);
        if (!node || node.type !== 'dir') return ctx.error(`tree: ${t}: not a directory`);
        const abs = ctx.abs(t);
        ctx.print({ text: ctx.display(abs), tone: 'dir' });
        for (const l of treeLines(node, abs)) {
          const cut = l.text.lastIndexOf(l.node.name);
          const cmd = l.node.type === 'dir' ? `cd ${l.path}; ls` : l.node.meta?.launch ? `launch ${l.node.meta.launch}` : `cat ${l.path}`;
          ctx.print({ text: l.text.slice(0, cut), tone: 'dim' }, { text: l.text.slice(cut), cmd, tone: l.node.type === 'dir' ? 'dir' : undefined });
        }
        const n = countNodes(node);
        ctx.print({ text: `${n.dirs - 1} directories, ${n.files} files`, tone: 'dim' });
      }
    },
    {
      name: 'projects', summary: 'the engineering ledger, optionally by stage', usage: 'projects [stage]',
      detail: [`Stages: ${Object.keys(m.STAGES).join(', ')}.`],
      run(args, ctx) {
        const stage = args[0];
        if (stage && !Object.hasOwn(m.STAGES, stage)) return ctx.error(`projects: unknown stage "${stage}". Stages: ${Object.keys(m.STAGES).join(', ')}`);
        const rows = PROJECTS.filter(p => !stage || p.stage === stage);
        if (narrow(ctx)) {
          for (const p of rows) {
            ctx.print({ text: p.title, cmd: `cat ${ctx.home}/work/${p.slug}.md`, tone: 'accent' });
            ctx.print({ text: `  ${p.stage} · ${p.evidence} · ${p.domain}`, tone: 'dim' });
          }
        } else {
          ctx.print({ text: `${pad('PROJECT', 29)}${pad('STAGE', 12)}${pad('EVIDENCE', 12)}DOMAIN`, tone: 'dim' });
          for (const p of rows) {
            ctx.print({ text: pad(p.title, 29), cmd: `cat ${ctx.home}/work/${p.slug}.md`, tone: 'accent' }, `${pad(p.stage, 12)}${pad(p.evidence, 12)}${p.domain}`);
          }
        }
        ctx.print({ text: `${rows.length} of ${PROJECTS.length}. Definitions: `, tone: 'dim' }, { text: 'cat /etc/evidence', cmd: 'cat /etc/evidence' });
      }
    },
    {
      name: 'research', summary: 'the research and creative archive', usage: 'research',
      run(_, ctx) {
        if (narrow(ctx)) {
          for (const a of ARCHIVE) {
            ctx.print({ text: a.title, cmd: `cat ${ctx.home}/research/${a.slug}.md`, tone: 'accent' });
            ctx.print({ text: `  ${a.stage} · ${a.evidence} · ${a.domain}`, tone: 'dim' });
          }
        } else {
          ctx.print({ text: `${pad('ENTRY', 14)}${pad('STAGE', 11)}${pad('EVIDENCE', 13)}DOMAIN`, tone: 'dim' });
          for (const a of ARCHIVE) ctx.print({ text: pad(a.title, 14), cmd: `cat ${ctx.home}/research/${a.slug}.md`, tone: 'accent' }, `${pad(a.stage, 11)}${pad(a.evidence, 13)}${a.domain}`);
        }
        ctx.print({ text: 'Premise-level descriptions only. "unrecovered" means only the name is on record.', tone: 'dim' });
      }
    },
    {
      name: 'resume', summary: 'experience summary and the full résumé', usage: 'resume',
      run(_, ctx) {
        ctx.print({ text: `${SITE.name} — ${SITE.role}, ${SITE.location}`, tone: 'accent' });
        ctx.print({ text: SITE.since, tone: 'dim' });
        for (const e of EXPERIENCE) ctx.print(pad(e.period, 24), { text: `${e.org}`, tone: 'accent' }, ` · ${e.title}`);
        ctx.print('');
        ctx.print('Full text: ', { text: 'cat ~/resume.txt', cmd: 'cat ~/resume.txt' }, '   PDF: ', { text: SITE.resumePdf, href: SITE.resumePdf }, '   HTML: ', { text: 'resume.html', href: 'resume.html' });
      }
    },
    {
      name: 'contact', summary: 'how to reach me', usage: 'contact',
      run(_, ctx) {
        ctx.print(pad('email', 8), { text: SITE.email, href: `mailto:${SITE.email}` });
        ctx.print(pad('github', 8), { text: SITE.github.replace('https://', ''), href: SITE.github });
        ctx.print(pad('résumé', 8), { text: SITE.resumePdf, href: SITE.resumePdf });
        ctx.print({ text: 'Available for senior engineering roles and scoped contract work.', tone: 'dim' });
      }
    },
    {
      name: 'services', summary: 'contract services', usage: 'services',
      run(_, ctx) {
        for (const s of SERVICES) { ctx.print({ text: s.title, tone: 'accent' }); ctx.print(s.body); ctx.print(''); }
        ctx.print('Start with ', { text: 'contact', cmd: 'contact' }, '.');
      }
    },
    {
      name: 'launch', summary: 'open an interactive piece', usage: 'launch [field | contour | asi-console]',
      run(args, ctx) {
        if (!args[0]) {
          for (const l of LAUNCHERS) ctx.print({ text: pad(l.name, 13), cmd: `launch ${l.name}`, tone: 'accent' }, l.label);
          return;
        }
        const name = args[0].replace(/^.*\//, '');
        const l = LAUNCHERS.find(x => x.name === name);
        if (!l) return ctx.error(`launch: nothing called "${args[0]}". Run \`launch\` for the list.`);
        if (l.href) { ctx.print({ text: `Opening ${l.href}…`, tone: 'dim' }); ctx.effect({ type: 'navigate', href: l.href }); return; }
        ctx.print({ text: `launching ${l.name} — Esc closes it.`, tone: 'dim' });
        ctx.effect({ type: 'launch', target: l.name });
      }
    },
    {
      name: 'open', summary: 'open a file’s page on the plain site', usage: 'open <file>',
      run(args, ctx) {
        if (!args[0]) return ctx.error('open: which file? Try: open work/claimetapp.md');
        const node = ctx.lookup(args[0]);
        if (!node) return ctx.error(`open: ${args[0]}: no such file`);
        if (node.meta?.launch && !node.meta?.href) return ctx.effect({ type: 'launch', target: node.meta.launch });
        if (!node.meta?.href) return ctx.error(`open: ${args[0]} has no page. Try: cat ${args[0]}`);
        ctx.print({ text: `Opening ${node.meta.href}…`, tone: 'dim' });
        ctx.effect({ type: 'navigate', href: node.meta.href });
      }
    },
    {
      name: 'grep', summary: 'search every file (case-insensitive)', usage: 'grep <text> [path]',
      run(args, ctx) {
        const { rest } = parseFlags(args);
        if (!rest[0]) return ctx.error('grep: what should I look for? Example: grep postgres');
        const needle = rest[0].toLowerCase();
        const start = rest[1] ?? '~';
        const node = ctx.lookup(start);
        if (!node) return ctx.error(`grep: ${start}: no such file or directory`);
        let hits = 0;
        for (const [path, f] of walkFiles(node, ctx.abs(start))) {
          f.content.split('\n').forEach((line, i) => {
            if (hits >= 60 || !line.toLowerCase().includes(needle)) return;
            hits++;
            ctx.print({ text: `${ctx.display(path)}:${i + 1}`, cmd: `cat ${path}`, tone: 'accent' }, { text: ': ', tone: 'dim' }, line.trim().slice(0, 160));
          });
        }
        ctx.print({ text: hits ? `${hits}${hits >= 60 ? '+' : ''} match${hits === 1 ? '' : 'es'}` : 'no matches', tone: 'dim' });
      }
    },
    {
      name: 'history', summary: 'commands run in this session', usage: 'history',
      run(_, ctx) { ctx.state.history.forEach((h, i) => ctx.print({ text: pad(i + 1, 5), tone: 'dim' }, { text: h, cmd: h })); }
    },
    {
      name: 'echo', summary: 'print text', usage: 'echo [text…]',
      run(args, ctx) { ctx.print(args.join(' ')); }
    },
    {
      name: 'whoami', summary: 'who is on each side of the screen', usage: 'whoami',
      run(_, ctx) {
        ctx.print(`${SITE.name} — ${SITE.role}, ${SITE.location}.`);
        ctx.print({ text: 'You are a visitor. This filesystem is read-only and lives entirely in this page.', tone: 'dim' });
      }
    },
    {
      name: 'uname', summary: 'what this system actually is', usage: 'uname [-a]',
      run(_, ctx) {
        ctx.print(`Meridian ${SITE.version} — a virtual filesystem and command interpreter written in plain JavaScript.`);
        ctx.print({ text: `No server, no network calls, no code execution. Generated from data/manifest.mjs (evidence reviewed ${SITE.reviewed}).`, tone: 'dim' });
        ctx.print({ text: 'Source: ', tone: 'dim' }, { text: 'github.com/ya1-oa/ya1-oa.github.io', href: 'https://github.com/ya1-oa/ya1-oa.github.io' });
      }
    },
    {
      name: 'clear', summary: 'clear the screen', usage: 'clear',
      run(_, ctx) { ctx.effect({ type: 'clear' }); }
    },
    {
      name: 'exit', aliases: ['logout', 'quit'], summary: 'return to the plain portfolio', usage: 'exit',
      run(_, ctx) { ctx.effect({ type: 'navigate', href: 'index.html' }); }
    }
  ];
  return commands;
}
