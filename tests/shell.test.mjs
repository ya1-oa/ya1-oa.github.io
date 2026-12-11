import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../data/manifest.mjs';
import { createCommands, linkify } from '../js/kernel/commands.mjs';
import { buildTree, HOME } from '../js/kernel/tree.mjs';
import { createShell, tokenize, splitSequence, parseFlags, MAX_LINE } from '../js/kernel/shell.mjs';

function fresh() {
  const commands = createCommands(M);
  return createShell({ root: buildTree(M, commands.map(c => c.name)), home: HOME, commands });
}
const text = r => r.lines.map(l => l.map(s => s.text).join('')).join('\n');

test('tokenize handles quotes, escapes and whitespace', () => {
  assert.deepEqual(tokenize('  cat   "a b"  c\\ d \'e"f\'').tokens, ['cat', 'a b', 'c d', 'e"f']);
  assert.deepEqual(tokenize('echo ""').tokens, ['echo', '']);
  assert.match(tokenize('echo "open').error, /unterminated double quote/);
});

test('splitSequence splits on ; outside quotes only', () => {
  assert.deepEqual(splitSequence('cd work; ls -l ;; pwd'), ['cd work', 'ls -l', 'pwd']);
  assert.deepEqual(splitSequence('echo "a;b"; pwd'), ['echo "a;b"', 'pwd']);
});

test('parseFlags separates combined flags and honours --', () => {
  const { flags, rest } = parseFlags(['-la', 'x', '--', '-y']);
  assert.deepEqual([...flags].sort(), ['a', 'l']);
  assert.deepEqual(rest, ['x', '-y']);
});

test('starts at home; cd, pwd, cd - and cd ~ work', () => {
  const sh = fresh();
  assert.equal(sh.prompt(), 'yakir@meridian:~$');
  sh.exec('cd work');
  assert.equal(sh.state.cwd, `${HOME}/work`);
  assert.equal(text(sh.exec('pwd')), `${HOME}/work`);
  sh.exec('cd /etc'); sh.exec('cd -');
  assert.equal(sh.state.cwd, `${HOME}/work`);
  sh.exec('cd'); assert.equal(sh.state.cwd, HOME);
  assert.match(text(sh.exec('cd README')), /not a directory/);
  assert.match(text(sh.exec('cd /nowhere')), /no such directory/);
  assert.equal(sh.state.cwd, HOME);
});

test('ls lists every project file, and -l shows stage and evidence', () => {
  const sh = fresh();
  const out = text(sh.exec('ls -l work'));
  for (const p of M.PROJECTS) {
    assert.match(out, new RegExp(`${p.stage}\\s+${p.evidence}\\s+${p.slug}\\.md`));
  }
  assert.match(text(sh.exec('ls nope')), /no such file or directory/);
});

test('cat prints project files generated from the manifest', () => {
  const sh = fresh();
  for (const p of M.PROJECTS) {
    const out = text(sh.exec(`cat ~/work/${p.slug}.md`));
    assert.ok(out.startsWith(p.title.toUpperCase()), p.slug);
    assert.ok(out.includes(p.summary), `${p.slug} summary`);
    for (const l of p.limits ?? []) assert.ok(out.includes(l), `${p.slug} limit`);
  }
  assert.match(text(sh.exec('cat work')), /is a directory/);
  assert.match(text(sh.exec('cat')), /which file/);
});

test('tree, projects, research, resume, contact, services, help', () => {
  const sh = fresh();
  assert.match(text(sh.exec('tree')), /\d+ directories, \d+ files/);
  assert.match(text(sh.exec('projects')), new RegExp(`${M.PROJECTS.length} of ${M.PROJECTS.length}`));
  const proto = M.PROJECTS.filter(p => p.stage === 'prototype').length;
  assert.match(text(sh.exec('projects prototype')), new RegExp(`${proto} of`));
  assert.match(text(sh.exec('projects bogus')), /unknown stage/);
  const r = text(sh.exec('research'));
  for (const a of M.ARCHIVE) assert.ok(r.includes(a.title), a.title);
  assert.match(text(sh.exec('resume')), /All Phase Consulting/);
  assert.match(text(sh.exec('contact')), new RegExp(M.SITE.email.replace('.', '\\.')));
  assert.match(text(sh.exec('services')), /Workflow reliability audit/);
  const help = text(sh.exec('help'));
  for (const c of ['help', 'ls', 'cd', 'cat', 'tree', 'projects', 'resume', 'research', 'contact', 'launch']) assert.match(help, new RegExp(`^${c}\\b`, 'm'));
  assert.match(text(sh.exec('help ls')), /ls \[-l\]/);
  assert.match(text(sh.exec('man cat')), /cat <file/);
});

test('narrow terminals get a stacked projects layout', () => {
  const sh = fresh();
  sh.state.columns = 40;
  const out = text(sh.exec('projects'));
  assert.match(out, /^ClaimetApp$/m);
  assert.match(out, /^ {2}production · inspected · Claims operations$/m);
});

test('launch and open produce effects instead of doing anything themselves', () => {
  const sh = fresh();
  assert.deepEqual(sh.exec('launch field').effects, [{ type: 'launch', target: 'field' }]);
  assert.deepEqual(sh.exec('launch asi-console').effects, [{ type: 'navigate', href: 'console.html' }]);
  assert.match(text(sh.exec('launch rm')), /nothing called/);
  assert.deepEqual(sh.exec('open work/claimetapp.md').effects, [{ type: 'navigate', href: 'claimetapp.html' }]);
  assert.deepEqual(sh.exec('open work/breach-lab.md').effects, [{ type: 'navigate', href: 'archive.html#breach-lab' }]);
  assert.deepEqual(sh.exec('exit').effects, [{ type: 'navigate', href: 'index.html' }]);
  assert.deepEqual(sh.exec('clear').effects, [{ type: 'clear' }]);
});

test('grep searches content case-insensitively', () => {
  const sh = fresh();
  const out = text(sh.exec('grep DELTA'));
  assert.match(out, /work\/claimetapp\.md:\d+/);
  assert.match(text(sh.exec('grep zzzz-not-there')), /no matches/);
});

test('unknown commands, pipes and redirection are refused', () => {
  const sh = fresh();
  assert.match(text(sh.exec('rm -rf /')), /command not found: rm/);
  assert.match(text(sh.exec('ls | grep x')), /pipes and redirection/);
  assert.match(text(sh.exec('echo hi > f')), /pipes and redirection/);
});

test('hostile input never becomes a link or markup', () => {
  const sh = fresh();
  const allowed = new Set();
  const collect = r => r.lines.flat().filter(s => s.href).map(s => s.href);
  // hrefs that legitimately exist in the tree
  for (const p of M.PROJECTS) for (const l of collect(sh.exec(`cat ~/work/${p.slug}.md`))) allowed.add(l);
  const hostile = ['echo <img src=x onerror=alert(1)>', 'echo javascript:alert(1)', 'cat "<script>"', 'echo https://evil.example', 'cd "javascript:"', '<svg onload=alert(1)>', 'grep "<b>"'];
  for (const h of hostile) {
    const r = sh.exec(h);
    for (const href of collect(r)) assert.ok(allowed.has(href), `unexpected href ${href} from ${h}`);
    // the text is preserved verbatim (rendered with textContent by the UI)
    if (h.startsWith('echo <img')) assert.equal(text(r), '<img src=x onerror=alert(1)>');
  }
});

test('input length is bounded and history skips duplicates', () => {
  const sh = fresh();
  const r = sh.exec('echo ' + 'x'.repeat(5000));
  assert.ok(text(r).length <= MAX_LINE);
  sh.exec('pwd'); sh.exec('pwd'); sh.exec('ls');
  assert.deepEqual(sh.state.history.slice(-2), ['pwd', 'ls']);
});

test('tab completion completes commands and paths', () => {
  const sh = fresh();
  assert.equal(sh.complete('tr').line, 'tree ');
  assert.deepEqual(sh.complete('c').options, ['cat', 'cd', 'clear', 'contact']);
  assert.equal(sh.complete('cat wo').line, 'cat work/');
  assert.equal(sh.complete('cat work/clai').line, 'cat work/claimetapp.md ');
  assert.equal(sh.complete('cd /e').line, 'cd /etc/');
  assert.equal(sh.complete('ls zz').line, 'ls zz');
});

test('linkify recognises URLs and page names only', () => {
  const segs = linkify('see https://github.com/ya1-oa and claimetapp.html or resume pdf');
  assert.deepEqual(segs.filter(s => s.href).map(s => s.href), ['https://github.com/ya1-oa', 'claimetapp.html']);
});
