// Builds the virtual filesystem from the manifest. Its layout mirrors the page: every
// section of the homepage is a directory or file with an `anchor`, so moving through the
// filesystem moves through the page, and scrolling the page moves the working directory.

import { dir, file } from './vfs.mjs';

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
    kv([['what', p.domain], ['role', p.role], ['period', p.period], ['stack', (p.stack ?? []).join(' · ')]]),
    p.headline,
    p.lede
  ];
  for (const x of p.points ?? []) parts.push(`## ${x.h}\n${x.p}`);
  if (p.body) parts.push(p.body);
  if (p.engineering) parts.push(`## Under the hood\n${p.engineering}`);
  if (p.diagram) parts.push(`## Diagram\n${p.diagram.text.join('\n')}`);
  if (p.links?.length) parts.push(`## Links\n${p.links.map(s => `- ${s.label}: ${s.href}`).join('\n')}`);
  return parts.join('\n\n') + '\n';
}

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
  const { SITE, PROJECTS, SERVICES, WRITING, EXPERIENCE, PEOPLE, CAPABILITIES, LIFECYCLE, RESIDENCY, FOUNDATIONS } = m;
  const work = PROJECTS.filter(p => p.tier !== 'research');
  const research = PROJECTS.filter(p => p.tier === 'research');

  const workDirs = work.map(p => dir(p.slug, [
    file('README.md', projectText(p), { anchor: p.slug }),
    ...(p.links?.length ? [file('links.txt', p.links.map(s => `${s.label}\n  ${s.href}`).join('\n') + '\n')] : [])
  ], { anchor: p.slug, status: p.domain }));

  const researchFiles = [
    file('foundations.md', `${header(FOUNDATIONS.title)}\n\n${FOUNDATIONS.question}\n\n${FOUNDATIONS.body.join('\n\n')}\n\n${FOUNDATIONS.domains.map(d => `- ${d}`).join('\n')}\n`, { anchor: 'foundations' }),
    ...research.map(p => file(`${p.slug}.md`, projectText(p), { anchor: p.slug, status: p.domain })),
    file('residency.md', `${header('Engineering residency')}\n${RESIDENCY.map(r => `## ${r.title} · ${r.field}\n${r.q}`).join('\n\n')}\n`, { anchor: 'residency' })
  ];

  const lab = LAUNCHERS.map(l => file(l.name, `${l.label}\n\nRun: launch ${l.name}\n`, { launch: l.name, href: l.href }));

  const writing = WRITING.map(w =>
    file(`${w.href.replace(/^.*\//, '').replace(/\.html$/, '')}.md`, `${header(w.title)}\n${w.topic}\n\nRead: ${w.href}\n`, { href: w.href }));

  const about = `${header(SITE.name)}\n${SITE.role} · ${SITE.location}\n\n${SITE.intro}\n\n${SITE.lead}\n`;
  const capabilities = `${header('What I can build')}\n${LIFECYCLE.map((l, i) => `${String(i + 1).padStart(2, '0')} ${l.stage}: ${l.body}`).join('\n')}\n\n${CAPABILITIES.map(c => `## ${c.title}\n${c.body}`).join('\n\n')}\n`;
  const people = `${header('People & collaborations')}\n${PEOPLE.map(x => `## ${x.title}\n${x.with}\n\n${x.body}`).join('\n\n')}\n`;
  const experience = `${header('Experience')}\n${EXPERIENCE.map(e => `${e.period.padEnd(24)}${e.org} — ${e.title}`).join('\n')}\n\nFull text: cat ~/resume.txt\n`;
  const contact = `${header('Contact')}\nemail   ${SITE.email}\ngithub  ${SITE.github}\nresume  ${SITE.resumePdf}\n\nOpen to senior engineering roles and scoped contract work. ${SITE.location} or remote.\n`;

  return dir('', [
    dir('bin', commandNames.map(n => file(n, `${n}: built-in. Run \`help ${n}\`.\n`))),
    dir('etc', [file('motd', `Meridian ${SITE.version} — ${SITE.name}.\n`)]),
    dir('home', [
      dir('yakir', [
        file('about.txt', about, { anchor: 'top' }),
        dir('work', workDirs, { anchor: 'work' }),
        dir('research', researchFiles, { anchor: 'research' }),
        file('capabilities.txt', capabilities, { anchor: 'capabilities' }),
        file('people.txt', people, { anchor: 'people' }),
        dir('lab', lab, { anchor: 'lab' }),
        file('experience.txt', experience, { anchor: 'experience' }),
        file('resume.txt', resumeText(m), { href: SITE.resumePdf }),
        file('contact.txt', contact, { anchor: 'contact' }),
        file('services.txt', `${header('Ways to work together')}\n${SERVICES.map(s => `## ${s.title}\n${s.body}`).join('\n\n')}\n`, { anchor: 'services' }),
        dir('writing', writing)
      ], { anchor: 'top' })
    ])
  ]);
}
