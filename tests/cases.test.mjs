import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASES } from '../data/cases.mjs';
import { PROJECTS } from '../data/manifest.mjs';
import { generate, webpSize } from '../tools/build.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = generate();
const bySlug = Object.fromEntries(PROJECTS.map(p => [p.slug, p]));

test('every case study belongs to a featured project and gets its own page and sitemap entry', () => {
  for (const slug of Object.keys(CASES)) {
    assert.ok(bySlug[slug]?.featured, `${slug} is a featured project`);
    assert.ok(out.has(`work/${slug}.html`), `work/${slug}.html is generated`);
    assert.match(out.get('sitemap.xml'), new RegExp(`/work/${slug}\\.html<`));
    assert.match(out.get('index.html'), new RegExp(`href="work/${slug}\\.html"`), `the ${slug} stop links to its case study`);
  }
});

test('every screenshot exists as a WebP with alt text, a caption and its real size on the page', () => {
  for (const [slug, c] of Object.entries(CASES)) {
    assert.ok(c.shots.length >= 4, `${slug} has at least four screens`);
    const page = out.get(`work/${slug}.html`);
    for (const s of c.shots) {
      const f = join(ROOT, `images/work/${slug}/${s.src}.webp`);
      assert.ok(existsSync(f), f);
      const { w, h } = webpSize(readFileSync(f));
      assert.ok(w > 300 && h > 300, `${f} is ${w}x${h}`);
      assert.ok(s.alt?.length > 15 && s.caption?.length > 5, `${slug}/${s.src} has alt text and a caption`);
      assert.ok(page.includes(`src="/images/work/${slug}/${s.src}.webp" width="${w}" height="${h}"`), `${slug}/${s.src} carries its size`);
    }
  }
});

test('private projects publish screens and prose only, never code', () => {
  for (const [slug, c] of Object.entries(CASES)) {
    const priv = /private/i.test(bySlug[slug].access);
    if (priv) {
      assert.equal(c.code, undefined, `${slug} is private and has no code excerpt`);
      assert.equal(c.repo, undefined, `${slug} is private and links no repository`);
      assert.ok(c.noCode, `${slug} says why there is no code`);
      assert.doesNotMatch(out.get(`work/${slug}.html`), /class="cs-code"/);
    } else {
      for (const k of c.code ?? []) {
        assert.ok(c.repo && /^[0-9a-f]{7,40}$/.test(c.commit), `${slug} excerpts link to a pinned commit`);
        assert.equal(k.text.split('\n').length, k.to - k.from + 1, `${slug} ${k.file}: the excerpt covers exactly lines ${k.from}-${k.to}`);
      }
    }
  }
});

test('every case says how its screens were captured and where its numbers came from', () => {
  for (const [slug, c] of Object.entries(CASES)) {
    assert.ok(c.capture.length > 60, `${slug} capture conditions`);
    assert.match(c.measured, /20\d\d/, `${slug} measured date`);
    assert.ok(c.evidence.length > 0 && c.evidence.every(([cmd, o]) => cmd && o), `${slug} evidence log`);
  }
});
