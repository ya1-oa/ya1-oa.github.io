// Virtual filesystem. An immutable in-memory tree; no DOM, no I/O.
//
//   dir  node: { type: 'dir',  name, meta?: { anchor? }, children: { [name]: node } }
//   file node: { type: 'file', name, content: string, meta?: { href?, launch?, anchor?, status? } }
//
// Paths are POSIX-like strings. `normalize` never touches the tree, so it can be tested
// independently of `resolve`.

export const dir = (name, children = [], meta = {}) => ({
  type: 'dir',
  name,
  meta,
  children: Object.fromEntries(children.map(c => [c.name, c]))
});

export const file = (name, content, meta = {}) => ({ type: 'file', name, content: String(content), meta });

/**
 * Turn any user path into an absolute, normalized path.
 * Handles `~`, `~/x`, `.`, `..`, repeated and trailing slashes. `..` above `/` stays at `/`.
 */
export function normalize(cwd, path, home = '/') {
  let p = path === undefined || path === '' ? '.' : String(path);
  if (p === '~') p = home;
  else if (p.startsWith('~/')) p = home + p.slice(1);
  const parts = (p.startsWith('/') ? p : `${cwd}/${p}`).split('/');
  const out = [];
  for (const part of parts) {
    if (part === '' || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return '/' + out.join('/');
}

export function resolve(root, absPath) {
  if (!absPath.startsWith('/')) return null;
  let node = root;
  for (const part of absPath.split('/').filter(Boolean)) {
    if (node.type !== 'dir' || !Object.hasOwn(node.children, part)) return null;
    node = node.children[part];
  }
  return node;
}

// Directories first, then files, each alphabetical. Hidden (dot) entries only on request.
export function list(node, { all = false } = {}) {
  if (!node || node.type !== 'dir') return [];
  return Object.values(node.children)
    .filter(n => all || !n.name.startsWith('.'))
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1));
}

export function join(base, name) {
  return base === '/' ? `/${name}` : `${base}/${name}`;
}

// Lines for `tree`, with box-drawing connectors. Returns [{ text, path, node }].
export function treeLines(node, path, prefix = '') {
  const lines = [];
  const kids = list(node);
  kids.forEach((child, i) => {
    const last = i === kids.length - 1;
    const childPath = join(path, child.name);
    lines.push({ text: `${prefix}${last ? '└── ' : '├── '}${child.name}${child.type === 'dir' ? '/' : ''}`, path: childPath, node: child });
    if (child.type === 'dir') lines.push(...treeLines(child, childPath, prefix + (last ? '    ' : '│   ')));
  });
  return lines;
}

// Depth-first walk over files. Yields [path, node].
export function* walkFiles(node, path) {
  if (node.type === 'file') { yield [path, node]; return; }
  for (const child of list(node, { all: true })) yield* walkFiles(child, join(path, child.name));
}

export function countNodes(node) {
  if (node.type === 'file') return { files: 1, dirs: 0 };
  return list(node, { all: true }).reduce((acc, c) => {
    const n = countNodes(c);
    return { files: acc.files + n.files, dirs: acc.dirs + n.dirs };
  }, { files: 0, dirs: 1 });
}
