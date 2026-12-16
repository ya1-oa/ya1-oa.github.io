// A content fingerprint for an asset URL: /assets/x.css → /assets/x.css?v=1a2b3c4d.
// When the file changes, the URL changes, so browsers never show a stale stylesheet or script.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const memo = new Map();
export function ver(url) {
  if (!memo.has(url)) memo.set(url, createHash('sha1').update(readFileSync(join(ROOT, url))).digest('hex').slice(0, 8));
  return `${url}?v=${memo.get(url)}`;
}
