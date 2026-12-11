import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dir, file, normalize, resolve, list, treeLines, walkFiles, countNodes } from '../js/kernel/vfs.mjs';

const root = dir('', [
  dir('home', [dir('yakir', [file('README', 'hi'), dir('work', [file('b.md', 'B'), file('a.md', 'A')]), file('.hidden', 'x')])]),
  dir('etc', [file('motd', 'm')])
]);
const HOME = '/home/yakir';

test('normalize resolves relative, absolute, ~, . and ..', () => {
  assert.equal(normalize(HOME, 'work', HOME), '/home/yakir/work');
  assert.equal(normalize(HOME, './work/../work/', HOME), '/home/yakir/work');
  assert.equal(normalize(HOME, '/etc', HOME), '/etc');
  assert.equal(normalize('/etc', '~', HOME), HOME);
  assert.equal(normalize('/etc', '~/work', HOME), '/home/yakir/work');
  assert.equal(normalize(HOME, '', HOME), HOME);
  assert.equal(normalize(HOME, undefined, HOME), HOME);
});

test('normalize never climbs above root', () => {
  assert.equal(normalize('/', '../../..', HOME), '/');
  assert.equal(normalize(HOME, '../../../../etc', HOME), '/etc');
  assert.equal(normalize(HOME, '//etc///motd', HOME), '/etc/motd');
});

test('resolve finds nodes and rejects missing or file-traversing paths', () => {
  assert.equal(resolve(root, '/home/yakir/README').content, 'hi');
  assert.equal(resolve(root, '/').type, 'dir');
  assert.equal(resolve(root, '/nope'), null);
  assert.equal(resolve(root, '/home/yakir/README/x'), null);
  assert.equal(resolve(root, 'relative'), null);
});

test('resolve does not follow prototype keys', () => {
  assert.equal(resolve(root, '/constructor'), null);
  assert.equal(resolve(root, '/__proto__'), null);
  assert.equal(resolve(root, '/home/toString'), null);
});

test('list puts directories first, sorts names and hides dotfiles by default', () => {
  const names = list(resolve(root, HOME)).map(n => n.name);
  assert.deepEqual(names, ['work', 'README']);
  assert.ok(list(resolve(root, HOME), { all: true }).some(n => n.name === '.hidden'));
  assert.deepEqual(list(resolve(root, '/home/yakir/README')), []);
});

test('treeLines draws connectors and walkFiles/countNodes agree', () => {
  const lines = treeLines(resolve(root, HOME), HOME).map(l => l.text);
  assert.deepEqual(lines, ['├── work/', '│   ├── a.md', '│   └── b.md', '└── README']);
  const files = [...walkFiles(root, '')].map(([p]) => p);
  assert.equal(files.length, countNodes(root).files);
  assert.ok(files.includes('/home/yakir/.hidden'));
});
