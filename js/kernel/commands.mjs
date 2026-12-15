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
  const { SITE, PROJECTS, EXPERIENCE, SERVICES } = m;
  const work = PROJECTS.filter(p => p.tier !== 'research');
  const research = PROJECTS.filter(p => p.tier === 'research');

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
      detail: ['-l shows what each entry is.', '-a shows hidden entries.'],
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
              const meta = `${pad(k.type === 'dir' ? 'd' : '-', 2)}${pad(k.meta?.status ?? '', 20)}`;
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
        if (node.meta?.anchor) ctx.effect({ type: 'goto', anchor: node.meta.anchor, ...(node.meta.page ? { page: node.meta.page } : {}) });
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
          if (node.meta?.anchor && args.length === 1) ctx.effect({ type: 'goto', anchor: node.meta.anchor, ...(node.meta.page ? { page: node.meta.page } : {}) });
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
      name: 'projects', aliases: ['work'], summary: 'every project', usage: 'projects',
      run(_, ctx) {
        const row = (p, cmd) => narrow(ctx)
          ? [[{ text: p.title, cmd, tone: 'accent' }], [{ text: `  ${p.domain}`, tone: 'dim' }]]
          : [[{ text: pad(p.title, 30), cmd, tone: 'accent' }, p.domain]];
        for (const p of work) row(p, `cd ~/work/${p.slug}`).forEach(l => ctx.print(...l));
        ctx.print('');
        for (const p of research) row(p, `cat ~/research/${p.slug}.md`).forEach(l => ctx.print(...l));
      }
    },
    {
      name: 'research', summary: 'advanced systems and research', usage: 'research',
      run(_, ctx) {
        ctx.print({ text: pad(m.FOUNDATIONS.title, 48), cmd: 'cat ~/research/foundations.md', tone: 'accent' });
        for (const p of research) ctx.print({ text: pad(p.title, 48), cmd: `cat ~/research/${p.slug}.md`, tone: 'accent' }, { text: p.domain, tone: 'dim' });
        ctx.print({ text: pad('Engineering residency', 48), cmd: 'cat ~/research/residency.md', tone: 'accent' });
      }
    },
    {
      name: 'resume', summary: 'experience summary and the full résumé', usage: 'resume',
      run(_, ctx) {
        ctx.print({ text: `${SITE.name} — ${SITE.role}, ${SITE.location}`, tone: 'accent' });
        ctx.print({ text: SITE.since, tone: 'dim' });
        for (const e of EXPERIENCE) ctx.print(pad(e.period, 24), { text: `${e.org}`, tone: 'accent' }, ` · ${e.title}`);
        ctx.print('');
        ctx.print('Full text: ', { text: 'cat ~/resume.txt', cmd: 'cat ~/resume.txt' }, '   PDF: ', { text: SITE.resumePdf, href: SITE.resumePdf });
        ctx.effect({ type: 'goto', anchor: 'experience' });
      }
    },
    {
      name: 'contact', summary: 'how to reach me', usage: 'contact',
      run(_, ctx) {
        ctx.print(pad('email', 8), { text: SITE.email, href: `mailto:${SITE.email}` });
        ctx.print(pad('github', 8), { text: SITE.github.replace('https://', ''), href: SITE.github });
        ctx.print(pad('résumé', 8), { text: SITE.resumePdf, href: SITE.resumePdf });
        ctx.print({ text: 'Open to senior engineering roles and scoped contract work.', tone: 'dim' });
        ctx.effect({ type: 'goto', anchor: 'contact' });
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
      name: 'launch', summary: 'open an interactive piece', usage: 'launch [field | asi-console]',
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
        if (node.meta?.anchor) return ctx.effect({ type: 'goto', anchor: node.meta.anchor, ...(node.meta.page ? { page: node.meta.page } : {}) });
        if (!node.meta?.href) return ctx.error(`open: ${args[0]} has nothing to open. Try: cat ${args[0]}`);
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
      name: 'descend', aliases: ['underground', '3blak'], summary: 'there is another side to this', usage: 'descend',
      run(_, ctx) {
        ctx.print({ text: 'THE FUTURE IS NOT INHERITED. IT IS ENGINEERED.', tone: 'accent' });
        ctx.print({ text: 'Boarding the train to TRIPLE BLACK…', tone: 'dim' });
        ctx.effect({ type: 'descend' });
      }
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
        ctx.print({ text: 'No server, no network calls, no code execution. The filesystem is generated from the same data as the page.', tone: 'dim' });
        ctx.print({ text: 'Source: ', tone: 'dim' }, { text: 'github.com/ya1-oa/ya1-oa.github.io', href: 'https://github.com/ya1-oa/ya1-oa.github.io' });
      }
    },
    {
      name: 'clear', summary: 'clear the screen', usage: 'clear',
      run(_, ctx) { ctx.effect({ type: 'clear' }); }
    },
    {
      name: 'next', summary: 'travel to the next stop', usage: 'next',
      run(_, ctx) { ctx.effect({ type: 'step', by: 1 }); }
    },
    {
      name: 'prev', aliases: ['back'], summary: 'travel to the previous stop', usage: 'prev',
      run(_, ctx) { ctx.effect({ type: 'step', by: -1 }); }
    },
    {
      name: 'exit', aliases: ['logout', 'quit'], summary: 'close the terminal', usage: 'exit',
      run(_, ctx) { ctx.effect({ type: 'close' }); }
    }
  ];
  return commands;
}
