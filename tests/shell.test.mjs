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
  assert.match(text(sh.exec('cd about.txt')), /not a directory/);
  assert.match(text(sh.exec('cd /nowhere')), /no such directory/);
  assert.equal(sh.state.cwd, HOME);
});

const work = M.PROJECTS.filter(p => p.tier !== 'research');
const research = M.PROJECTS.filter(p => p.tier === 'research');

test('the filesystem mirrors the page: work as directories, research as files', () => {
  const sh = fresh();
  const ls = text(sh.exec('ls ~/work'));
  for (const p of work) assert.match(ls, new RegExp(`^${p.slug}/$`, 'm'));
  const r = text(sh.exec('ls -l ~/research'));
  for (const p of research) assert.ok(r.includes(`${p.slug}.md`) && r.includes(p.domain), p.slug);
  assert.ok(r.includes('foundations.md') && r.includes('residency.md'));
  assert.match(text(sh.exec('ls nope')), /no such file or directory/);
});

test('cat prints every project from the manifest', () => {
  const sh = fresh();
  for (const p of work) {
    const out = text(sh.exec(`cat ~/work/${p.slug}/README.md`));
    assert.ok(out.startsWith(p.title.toUpperCase()), p.slug);
    assert.ok(out.includes(p.lede), `${p.slug} lede`);
    for (const x of p.points ?? []) assert.ok(out.includes(x.p), `${p.slug} point`);
  }
  for (const p of research) assert.ok(text(sh.exec(`cat ~/research/${p.slug}.md`)).includes(p.lede), p.slug);
  assert.ok(text(sh.exec('cat ~/research/foundations.md')).includes(M.FOUNDATIONS.question));
  assert.match(text(sh.exec('cat work')), /is a directory/);
  assert.match(text(sh.exec('cat')), /which file/);
});

test('moving through the filesystem moves the page', () => {
  const sh = fresh();
  assert.deepEqual(sh.exec('cd work/claimetapp').effects, [{ type: 'goto', anchor: 'claimetapp' }]);
  assert.deepEqual(sh.exec('cd ~/lab').effects, [{ type: 'goto', anchor: 'lab' }]);
  assert.deepEqual(sh.exec('cat ~/about.txt').effects, [{ type: 'goto', anchor: 'top' }]);
  assert.deepEqual(sh.exec('cat ~/people.txt').effects, [{ type: 'goto', anchor: 'people' }]);
  assert.deepEqual(sh.exec('cd ~/research').effects, [{ type: 'goto', anchor: 'research' }]);
  assert.deepEqual(sh.exec('next').effects, [{ type: 'step', by: 1 }]);
  assert.deepEqual(sh.exec('prev').effects, [{ type: 'step', by: -1 }]);
  assert.deepEqual(sh.exec('contact').effects, [{ type: 'goto', anchor: 'contact' }]);
  assert.deepEqual(sh.exec('resume').effects, [{ type: 'goto', anchor: 'experience' }]);
});

test('tree, projects, research, services, help', () => {
  const sh = fresh();
  assert.match(text(sh.exec('tree')), /\d+ directories, \d+ files/);
  const pr = text(sh.exec('projects'));
  for (const p of M.PROJECTS) assert.ok(pr.includes(p.title), p.title);
  const r = text(sh.exec('research'));
  for (const p of research) assert.ok(r.includes(p.title), p.title);
  assert.ok(r.includes(M.FOUNDATIONS.title));
  assert.match(text(sh.exec('services')), /Build a product with you/);
  const help = text(sh.exec('help'));
  for (const c of ['help', 'ls', 'cd', 'cat', 'tree', 'projects', 'resume', 'research', 'contact', 'launch', 'next']) assert.match(help, new RegExp(`^${c}\\b`, 'm'));
  assert.match(text(sh.exec('help ls')), /ls \[-l\]/);
});

test('narrow terminals get a stacked projects layout', () => {
  const sh = fresh();
  sh.state.columns = 40;
  const out = text(sh.exec('projects'));
  assert.match(out, /^ClaimetApp$/m);
  assert.match(out, /^ {2}Intelligent enterprise operations$/m);
});

test('launch, open and exit produce effects instead of acting directly', () => {
  const sh = fresh();
  assert.deepEqual(sh.exec('launch field').effects, [{ type: 'launch', target: 'field' }]);
  assert.deepEqual(sh.exec('launch asi-console').effects, [{ type: 'navigate', href: 'console.html' }]);
  assert.match(text(sh.exec('launch rm')), /nothing called/);
  assert.deepEqual(sh.exec('open work/claimetapp').effects, [{ type: 'goto', anchor: 'claimetapp' }]);
  assert.deepEqual(sh.exec('open research/hall.md').effects, [{ type: 'goto', anchor: 'hall' }]);
  assert.deepEqual(sh.exec('exit').effects, [{ type: 'close' }]);
  assert.deepEqual(sh.exec('clear').effects, [{ type: 'clear' }]);
});

test('grep searches content case-insensitively', () => {
  const sh = fresh();
  assert.match(text(sh.exec('grep DELTA')), /work\/claimetapp\/README\.md:\d+/);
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
  for (const p of M.PROJECTS) for (const l of collect(sh.exec(p.featured ? `cat ~/work/${p.slug}/README.md` : `cat ~/lab/${p.slug}.md`))) allowed.add(l);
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
  assert.equal(sh.complete('ne').line, 'next ');
  assert.equal(sh.complete('cat wo').line, 'cat work/');
  assert.equal(sh.complete('cat work/clai').line, 'cat work/claimetapp/');
  assert.equal(sh.complete('cat work/claimetapp/R').line, 'cat work/claimetapp/README.md ');
  assert.equal(sh.complete('cd /e').line, 'cd /etc/');
  assert.equal(sh.complete('ls zz').line, 'ls zz');
});

test('linkify recognises URLs and page names only', () => {
  const segs = linkify('see https://github.com/ya1-oa and claimetapp.html or resume pdf');
  assert.deepEqual(segs.filter(s => s.href).map(s => s.href), ['https://github.com/ya1-oa', 'claimetapp.html']);
});

test('the Syntara architecture lives in the filesystem and points at its own page', async () => {
  const { SYNTARA, RUN } = await import('../data/syntara.mjs');
  const fold = { ascent: 'syn-top', shape: 'syn-top', confluence: 'run-dispatch', lifecycle: 'run-contract' };
  const sh = fresh();
  assert.deepEqual(sh.exec('cd ~/work/syntara/architecture').effects, [{ type: 'goto', anchor: 'syn-top', page: 'syntara.html' }]);
  for (const c of SYNTARA.chapters) {
    const r = sh.exec(`cat ${c.id}.md`);
    assert.ok(text(r).startsWith(c.title.toUpperCase()), c.id);
    assert.deepEqual(r.effects, [{ type: 'goto', anchor: fold[c.id] ?? `syn-${c.id}`, page: 'syntara.html' }]);
  }
  const log = sh.exec(`cat run-${RUN.id}.log`);
  assert.deepEqual(log.effects, [{ type: 'goto', anchor: 'run-contract', page: 'syntara.html' }]);
  for (const ph of RUN.phases) for (const [, , line] of ph.log) assert.ok(text(log).includes(line), line);
});

