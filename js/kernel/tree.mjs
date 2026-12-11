// Builds the virtual filesystem from the manifest. Its layout mirrors the page: every
// stop on the journey is a directory or file with an `anchor`, so moving through the
// filesystem moves through the page, and scrolling the page moves the working directory.

import { dir, file } from './vfs.mjs';
import { SYNTARA, RUN } from '../../data/syntara.mjs';

export const HOME = '/home/yakir';

export const LAUNCHERS = [
  { name: 'field', label: 'The contour field on the GPU. Move the pointer through it.' },
  { name: 'asi-console', label: 'ASI Console, a five-turn simulation from The Hall.', href: 'console.html' }
];

const rule = s => '─'.repeat(Math.min(64, s.length));
const header = title => `${title.toUpperCase()}\n${rule(title)}`;
const kv = rows => {
  const rs = rows.filter(([, v]) => v);
  const w = Math.max(...rs.map(([k]) => k.length));
  return rs.map(([k, v]) => `${k.padEnd(w)}  ${v}`).join('\n');
};

export function projectText(p) {
  const parts = [
    header(p.title),
    kv([['status', p.status], ['role', p.role], ['period', p.period], ['stack', (p.stack ?? []).join(' · ')]]),
    p.summary
  ];
  if (p.highlights) parts.push(p.highlights.map(h => `- ${h}`).join('\n'));
  for (const s of p.sections ?? []) parts.push(`## ${s.h}\n${s.p.join('\n\n')}`);
  if (p.diagram) parts.push(`## Diagram\n${p.diagram.text.join('\n')}`);
  if (p.sources?.length) parts.push(`## Links\n${p.sources.map(s => `- ${s.label}: ${s.href}`).join('\n')}`);
  return parts.join('\n\n') + '\n';
}

export function chapterText(c) {
  const parts = [header(c.title), ...(c.body ?? [])];
  if (c.steps) parts.push(c.steps.map(([, h, b], i) => `${String(i + 1).padStart(2, '0')} ${h}\n   ${b}`).join('\n'));
  if (c.diagram) parts.push(c.diagram.join('\n'));
  if (c.adrs) parts.push(c.adrs.map(([d, w]) => `- ${d}: ${w}`).join('\n'));
  return parts.join('\n\n') + '\n';
}

/** The recorded run as a plain log, exactly the lines the replay page shows. */
export function runText(r) {
  const head = [header(`run ${r.id} · ${r.project}`), kv([['objective', r.objective], ['model', r.mode], ['strategy', r.strategy]])];
  const body = r.phases.map(ph => `## ${ph.title}\n${ph.log.map(([t, k, x]) => `${(t || '').padEnd(11)}  ${k.padEnd(22)}  ${x}`).join('\n')}`);
  return [...head, ...body, kv(r.totals)].join('\n\n') + '\n';
}

// Chapters folded into the replay point at the part of it that tells their story.
const CHAPTER_ANCHOR = { ascent: 'syn-top', shape: 'syn-top', confluence: 'run-dispatch', lifecycle: 'run-contract' };

export function resumeText(m) {
  const { SITE, EXPERIENCE, SKILLS } = m;
  return [
    `${SITE.name.toUpperCase()}\n${SITE.role} · ${SITE.location}\n${SITE.email} · github.com/ya1-oa`,
    SITE.since,
    ...EXPERIENCE.map(e => `${e.org} | ${e.title} | ${e.period}\n${e.points.map(p => `- ${p}`).join('\n')}`),
    `Skills: ${SKILLS.join(', ')}`,
    `PDF: ${SITE.resumePdf}`
  ].join('\n\n') + '\n';
}

export function buildTree(m, commandNames = []) {
  const { SITE, PROJECTS, ARCHIVE, SERVICES, WRITING, EXPERIENCE } = m;
  const featured = PROJECTS.filter(p => p.featured).sort((a, b) => a.featured - b.featured);
  const others = PROJECTS.filter(p => !p.featured);

  const page = 'syntara.html';
  const syn = dir('architecture', [
    file(`run-${RUN.id}.log`, runText(RUN), { anchor: 'run-contract', page }),
    ...SYNTARA.chapters.map(c => file(`${c.id}.md`, chapterText(c), { anchor: CHAPTER_ANCHOR[c.id] ?? `syn-${c.id}`, page }))
  ], { anchor: 'syn-top', page });
  const work = featured.map(p => dir(p.slug, [
    file('README.md', projectText(p), { anchor: p.slug }),
    ...(p.slug === 'syntara' ? [syn] : []),
    ...(p.sources?.length ? [file('links.txt', p.sources.map(s => `${s.label}\n  ${s.href}`).join('\n') + '\n')] : [])
  ], { anchor: p.slug }));

  const lab = [
    ...others.map(p => file(`${p.slug}.md`, projectText(p), { anchor: 'lab', status: p.status })),
    ...LAUNCHERS.map(l => file(l.name, `${l.label}\n\nRun: launch ${l.name}\n`, { launch: l.name, href: l.href }))
  ];

  const research = ARCHIVE.filter(a => !a.hidden).map(a =>
    file(`${a.slug}.md`, `${header(a.title)}\n${kv([['status', a.status], ['kind', a.domain]])}\n\n${a.summary}\n`));

  const writing = WRITING.map(w =>
    file(`${w.href.replace(/^.*\//, '').replace(/\.html$/, '')}.md`, `${header(w.title)}\n${w.topic}\n\nRead: ${w.href}\n`, { href: w.href }));

  const about = `${header(SITE.name)}\n${SITE.role} · ${SITE.location}\n\n${SITE.intro}\n\n${SITE.lead}\n`;
  const experience = `${header('Experience')}\n${EXPERIENCE.map(e => `${e.period.padEnd(24)}${e.org} — ${e.title}`).join('\n')}\n\nFull text: cat ~/resume.txt\n`;
  const contact = `${header('Contact')}\nemail   ${SITE.email}\ngithub  ${SITE.github}\nresume  ${SITE.resumePdf}\n\nOpen to senior engineering roles and scoped contract work. ${SITE.location} or remote.\n`;

  return dir('', [
    dir('bin', commandNames.map(n => file(n, `${n}: built-in. Run \`help ${n}\`.\n`))),
    dir('etc', [file('motd', `Meridian ${SITE.version} — ${SITE.name}.\n`)]),
    dir('home', [
      dir('yakir', [
        file('about.txt', about, { anchor: 'about' }),
        dir('work', work, { anchor: 'work' }),
        dir('lab', lab, { anchor: 'lab' }),
        file('experience.txt', experience, { anchor: 'experience' }),
        file('resume.txt', resumeText(m), { href: SITE.resumePdf }),
        file('contact.txt', contact, { anchor: 'contact' }),
        file('services.txt', `${header('Contract services')}\n${SERVICES.map(s => `## ${s.title}\n${s.body}`).join('\n\n')}\n`, { anchor: 'contact' }),
        dir('writing', writing),
        dir('.research', research)
      ], { anchor: 'top' })
    ])
  ]);
}
