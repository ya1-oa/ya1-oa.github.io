// Builds the virtual filesystem from the manifest. The kernel never holds a fact the
// manifest does not, and the static pages are generated from the same data.

import { dir, file } from './vfs.mjs';

export const HOME = '/home/yakir';

export const LAUNCHERS = [
  { name: 'field', label: 'Contour field, drawn by a WebGL shader. Move the pointer to press a well into it.' },
  { name: 'contour', label: 'The same field, drawn in text. Works everywhere.' },
  { name: 'asi-console', label: 'ASI Console, the playable prototype from The Hall.', href: 'console.html' }
];

const rule = s => '─'.repeat(Math.min(64, s.length));

function header(title) {
  return `${title.toUpperCase()}\n${rule(title)}`;
}

function kv(rows) {
  const width = Math.max(...rows.map(([k]) => k.length));
  return rows.filter(([, v]) => v).map(([k, v]) => `${k.padEnd(width)}  ${v}`).join('\n');
}

export function projectText(p, m) {
  const parts = [
    header(p.title),
    kv([
      ['stage', `${p.stage} — ${m.STAGES[p.stage]}`],
      ['evidence', `${p.evidence} — ${p.evidenceNote ?? m.EVIDENCE[p.evidence]}`],
      ['domain', p.domain],
      ['role', p.role],
      ['period', p.period],
      ['stack', (p.stack ?? []).join(' · ')]
    ]),
    p.summary
  ];
  for (const s of p.sections ?? []) parts.push(`## ${s.h}\n${s.p.join('\n\n')}`);
  if (p.diagram) parts.push(`## Diagram\n${p.diagram.label}\n\n${p.diagram.text.join('\n')}`);
  if (p.sources?.length) parts.push(`## Sources\n${p.sources.map(s => `- ${s.label}: ${s.href}`).join('\n')}`);
  if (p.limits?.length) parts.push(`## What this does not claim\n${p.limits.map(l => `- ${l}`).join('\n')}`);
  if (p.page) parts.push(`Case study: ${p.slug}.html`);
  return parts.join('\n\n') + '\n';
}

export function resumeText(m) {
  const { SITE, EXPERIENCE, SKILLS } = m;
  const parts = [
    `${SITE.name.toUpperCase()}\n${SITE.role} · ${SITE.location}\n${SITE.email} · ${SITE.origin.replace('https://', '')} · github.com/ya1-oa`,
    SITE.since,
    '## Experience',
    ...EXPERIENCE.map(e => `${e.org} | ${e.title} | ${e.period}\n${e.points.map(p => `- ${p}`).join('\n')}`),
    '## Technical skills',
    SKILLS.join(', '),
    `PDF: ${SITE.resumePdf}\nHTML: resume.html`
  ];
  return parts.join('\n\n') + '\n';
}

export function buildTree(m, commandNames = []) {
  const { SITE, PROJECTS, ARCHIVE, SERVICES, WRITING, STAGES, EVIDENCE } = m;

  const work = PROJECTS.map(p => file(`${p.slug}.md`, projectText(p, m), {
    href: p.page ? `${p.slug}.html` : `archive.html#${p.slug}`,
    stage: p.stage, evidence: p.evidence, title: p.title
  }));

  const research = ARCHIVE.map(a => file(`${a.slug}.md`,
    `${header(a.title)}\n${kv([['stage', `${a.stage} — ${STAGES[a.stage]}`], ['evidence', `${a.evidence} — ${EVIDENCE[a.evidence]}`], ['domain', a.domain]])}\n\n${a.summary}\n`,
    { href: `research.html#${a.slug}`, stage: a.stage, evidence: a.evidence, title: a.title }));

  const writing = WRITING.map((w, i) => file(`${String(i + 1).padStart(2, '0')}-${w.href.replace(/^.*\//, '').replace(/\.html$/, '')}.md`,
    `${header(w.title)}\n${kv([['topic', w.topic], ['date', w.date], ['read', w.href]])}\n`, { href: w.href, title: w.title }));

  const lab = LAUNCHERS.map(l => file(l.name, `${l.label}\n\nRun: launch ${l.name}\n`, { launch: l.name, href: l.href }));

  const services = SERVICES.map(s => `## ${s.title}\n${s.body}`).join('\n\n');

  const readme = [
    header('Meridian'),
    `This is a virtual filesystem generated from the same manifest as the plain portfolio at ${SITE.origin}/.`,
    'Nothing here runs on a server. Every file is plain text built in your browser; commands only read it.',
    'Start with:  ls   cat work/claimetapp.md   projects   research   resume   contact   launch field',
    `Evidence in this tree was last reviewed on ${SITE.reviewed}. Each project states its stage and evidence level; run \`cat /etc/evidence\` for the definitions.`
  ].join('\n\n') + '\n';

  const evidence = [
    header('Stages'),
    kv(Object.entries(STAGES)),
    header('Evidence levels'),
    kv(Object.entries(EVIDENCE))
  ].join('\n\n') + '\n';

  return dir('', [
    dir('bin', commandNames.map(n => file(n, `${n}: built-in command. Run \`help ${n}\`.\n`))),
    dir('etc', [
      file('motd', `Meridian ${SITE.version} — ${SITE.name}, ${SITE.role.toLowerCase()}, ${SITE.location}.\n`),
      file('evidence', evidence)
    ]),
    dir('home', [
      dir('yakir', [
        file('README', readme),
        file('resume.txt', resumeText(m), { href: 'resume.html' }),
        file('contact.txt', `${header('Contact')}\nemail   ${SITE.email}\ngithub  ${SITE.github}\n\nAvailable for senior engineering roles and scoped contract work. ${SITE.location} or remote.\n`),
        file('services.txt', `${header('Contract services')}\n${services}\n`, { href: 'index.html#services' }),
        dir('work', work),
        dir('research', research),
        dir('writing', writing),
        dir('lab', lab)
      ])
    ])
  ]);
}
