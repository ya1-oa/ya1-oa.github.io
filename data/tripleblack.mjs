// TRIPLE BLACK: the underground beneath Meridian.
//
// This file is the curated public collection for the network: every word, station, venue
// and feed entry published under /3blak/. It is written for the public and kept apart from
// the private creative bibles. Venues for the creative universes carry a title, an
// atmosphere, a question and a status, and nothing else: no characters, plots, mechanics,
// maps or manuscripts. Edit the TEASERS block to change what each venue says.
//
// tools/build.mjs renders the pages from here; js/tb/world.mjs reads the same data for the
// terminal, the transmissions, the transit pass and the departure boards.

export const TB = {
  name: 'TRIPLE BLACK',
  short: '3BLAK',
  axiom: ['OUR CURRENCY IS KNOWLEDGE.', 'OUR DISCIPLINE IS MASTERY.', 'OUR OUTPUT IS CREATION.'],
  foundations: [
    { n: 'I', name: 'ORIGIN', words: ['Cultural memory', 'History', 'Identity', 'Self-knowledge'], line: 'Know where the work comes from.' },
    { n: 'II', name: 'MIND', words: ['Mathematics', 'Science', 'Engineering', 'Philosophy', 'Computer systems', 'Cryptography'], line: 'Understand how it works.' },
    { n: 'III', name: 'BODY', words: ['Creation', 'Discipline', 'Art', 'Enterprise', 'Invention'], line: 'Make it real.' }
  ]
};

// The network. Five lines out of Central.
export const LINES = [
  { id: 'L1', n: '01', name: 'Knowledge & Technology', color: '#3dff9a', stops: ['central', 'academy', 'code-black', 'hall', 'workshop'] },
  { id: 'L2', n: '02', name: 'Origin & Culture', color: '#ffb000', stops: ['central', 'manifesto', 'archive', 'renaissance', 'frequency'] },
  { id: 'L3', n: '03', name: 'Enterprise & Mastery', color: '#ff6a4d', stops: ['central', 'exchange', 'guild', 'network'] },
  { id: 'L4', n: '04', name: 'Creation & Imagination', color: '#3ad7ff', stops: ['central', 'depot', 'studio', 'arcade', 'district', 'workshop'] },
  { id: 'L5', n: '05', name: 'Uncharted', color: '#e8e6df', stops: ['central', 'horizon', 'network'], uncharted: true }
];

// Real, free places to learn. Used by the Academy, Code Black and the Workshop.
const R = {
  nand: { t: 'nand2tetris', u: 'https://www.nand2tetris.org/', d: 'Build a computer from a single logic gate up to an operating system.' },
  bandit: { t: 'OverTheWire: Bandit', u: 'https://overthewire.org/wargames/bandit/', d: 'Learn the shell by breaking into levels that were built to be broken.' },
  cryptopals: { t: 'Cryptopals', u: 'https://cryptopals.com/', d: 'Break real cryptography, one exercise at a time.' },
  pico: { t: 'picoCTF', u: 'https://picoctf.org/', d: 'Capture-the-flag challenges designed for learners.' },
  ostep: { t: 'Operating Systems: Three Easy Pieces', u: 'https://pages.cs.wisc.edu/~remzi/OSTEP/', d: 'A free book on how an operating system actually works.' },
  ocw: { t: 'MIT OpenCourseWare', u: 'https://ocw.mit.edu/', d: 'Full university courses, free, in mathematics, engineering and computing.' },
  cs50: { t: 'CS50', u: 'https://cs50.harvard.edu/x/', d: 'An introduction to computer science, free online.' },
  euler: { t: 'Project Euler', u: 'https://projecteuler.net/', d: 'Mathematics you can only finish by programming.' },
  eater: { t: 'Ben Eater', u: 'https://eater.net/', d: 'Build an 8-bit computer and a 6502 computer on breadboards.' },
  interp: { t: 'Crafting Interpreters', u: 'https://craftinginterpreters.com/', d: 'Write a programming language from scratch, free online.' },
  missing: { t: 'The Missing Semester', u: 'https://missing.csail.mit.edu/', d: 'The tools nobody teaches: the shell, editors, Git, debugging.' },
  owasp: { t: 'OWASP Top Ten', u: 'https://owasp.org/www-project-top-ten/', d: 'The most common ways web applications are broken, and how to defend them.' },
  lfs: { t: 'Linux From Scratch', u: 'https://www.linuxfromscratch.org/', d: 'Build a working Linux system from source.' },
  b3b1b: { t: '3Blue1Brown', u: 'https://www.3blue1brown.com/', d: 'Mathematics made visible: linear algebra, calculus, neural networks.' },
  fastai: { t: 'Practical Deep Learning', u: 'https://course.fast.ai/', d: 'Train real models first, learn the theory as you need it.' },
  schomburg: { t: 'Schomburg Center for Research in Black Culture', u: 'https://www.nypl.org/locations/schomburg', d: 'One of the great archives of the Black world, in Harlem.' },
  bgc: { t: 'Black Girls CODE', u: 'https://www.blackgirlscode.com/', d: 'Technology education for girls of color.' },
  nsbe: { t: 'National Society of Black Engineers', u: 'https://www.nsbe.org/', d: 'Students and professionals in engineering, since 1975.' },
  devcolor: { t: '/dev/color', u: 'https://devcolor.org/', d: 'A community of Black software engineers helping each other grow.' }
};
export const RESOURCES = R;


// Stations. Each has a scene (js/tb/scenes/<id>.mjs) whose hotspots point at block ids.
// Block kinds:
//   text {h?, p[], link?, refs?}   theses {items[]}       foundations {}
//   resources {h, keys[]}          exhibits {h, items[]}  code {h, src, note}
//   vm {}                          ladder {steps[]}       refs {slugs[]}
//   insignia {}  posters {}  wallpapers {}  compose {}  circuit {}  graph {}
//   paths {items[]}  pass {}  days {}  calls {keys[]}  signal {}  venues {ids[]}
//   transmissions {}  game {}  broadcast {}  disciplines {}  lines {}
export const STATIONS = [
  {
    id: 'central', name: 'CENTRAL', foundation: 'I II III',
    motto: 'All five lines start here.',
    describe: 'Central platform. A tiled corridor with a painted eye opens onto a wet platform. Posters on the wall, a departures board overhead, a train standing with its doors open. People walk the length of it.',
    lede: 'TRIPLE BLACK is a working network of people who study, build, publish and sell what they make. Each station is a place where that work happens. The board overhead shows what came out of it most recently.',
    blocks: []
  },
  {
    id: 'manifesto', name: 'THE MANIFESTO', foundation: 'I',
    motto: 'Twelve commitments. Hold us to them.',
    describe: 'A platform papered with posters: the insignia, the symbol sheet, “Culture is something we create”, “The future is not inherited”.',
    lede: 'These are the rules we work by. They are short so you can check us against them.',
    blocks: [
      { kind: 'theses', id: 'theses', items: [
        ['Read the system.', 'Every machine, protocol and contract was written by someone. Open it and read it before you trust it or pay for it.'],
        ['Learn it all the way down.', 'Gates, clocks, memory, compilers, networks. The parts are learnable, and whoever learns them owns the tool.'],
        ['Start from where we come from.', 'People who counted on bone, charted stars and computed orbits by hand left a method. We continue it.'],
        ['Take the slow road to mastery.', 'A year spent understanding something beats a lifetime of renting it.'],
        ['Own what we build.', 'Wages are fair. Ownership compounds. We study how products, companies and rights are made so we can make our own.'],
        ['Make the culture.', 'Books, films, games, music, clothes and software. We publish them ourselves.'],
        ['Defend first.', 'We study how systems fail so we can protect the people who rely on them. Only on systems we own or have permission to test.'],
        ['Teach what we learn.', 'Every station passes something on. A skill that stops with you is lost.'],
        ['Show the work.', 'Builds, sources and mistakes go in public. Claims come with evidence.'],
        ['Finish things.', 'An unfinished idea goes in the archive until it has an owner, a scope and a date.'],
        ['Hold every discipline.', 'Engineers, doctors, lawyers, architects, artists and founders all belong here.'],
        ['Leave it better.', 'Build systems that the next people can maintain, govern and improve without us.']
      ] },
      { kind: 'foundations' },
      { kind: 'text', id: 'write', h: 'Write on the wall', p: [
        'The wall takes submissions. Send a poster, a line or a commitment you think is missing. If it goes up, your name goes with it.'
      ], mail: 'Manifesto submission' }
    ]
  },
  {
    id: 'academy', name: 'THE ACADEMY', foundation: 'II',
    motto: 'Thirty days. Then you can build.',
    describe: 'A platform with a chalkboard of equations, a book with a city rising out of it, two wheatpasted portraits and a thirty-day calendar lit one square at a time.',
    lede: 'The Academy runs a 30-day software engineering residency and the study groups around it. It is free, it is hard, and it ends with you defending something you built.',
    blocks: [
      { kind: 'text', id: 'residency', h: 'The 30-day residency', p: [
        'One month, full time. You learn by repeating a cycle until it becomes reflex: read a worked solution, type it, rebuild it, solve a new one from blank, extend it, then defend it against someone trying to break it.',
        'By day 30 you will have shipped a real application, tested it, deployed it and defended it in public. The first cohort is forming now.'
      ], mail: 'Academy residency' },
      { kind: 'ladder', id: 'method', steps: [
        ['STUDY', 'Read a worked solution until you can explain every line.'],
        ['TYPE', 'Type it out by hand.'],
        ['ASSEMBLE', 'Rebuild it from the pieces without looking.'],
        ['GENERATE', 'Solve a new problem of the same shape from a blank page.'],
        ['EXTEND', 'Add something the original never did.'],
        ['DEFEND', 'Find how it breaks, then make it hold.']
      ] },
      { kind: 'days', id: 'days' },
      { kind: 'resources', id: 'curriculum', h: 'The reading', keys: ['cs50', 'missing', 'nand', 'ostep', 'interp', 'ocw', 'euler', 'b3b1b'] },
      { kind: 'calls', id: 'programme', keys: ['residency', 'nand-group', 'math-group'] },
      { kind: 'refs', slugs: ['nand-to-os', 'katherine-johnson', 'dorothy-vaughan'] }
    ]
  },
  {
    id: 'code-black', name: 'CODE BLACK', foundation: 'II',
    motto: 'Understand the machine.',
    describe: 'A dark green platform. A hooded figure on a poster, a keyhole wired like a circuit, a terminal typing to itself, an old CRT advertising the underground.',
    lede: 'Code Black is where we study security and systems: how machines run, how they fail and how to defend them. Everything here runs in your browser or on labs built to be broken.',
    blocks: [
      { kind: 'text', id: 'practice', h: 'The practice', p: [
        'Break only what you own or have written permission to test. Report what you find to the people who can fix it. Teach the defence with the attack.'
      ] },
      { kind: 'text', h: 'A whole computer in eight instructions', p: [
        'This machine has a stack, a program counter and eight instructions. Step through it and watch a program turn into arithmetic.'
      ] },
      { kind: 'vm' },
      { kind: 'code', h: 'The one-time pad in four lines', src: `const xor = (a, b) => a.map((x, i) => x ^ b[i]);
const msg = [...new TextEncoder().encode('ORIGIN')];
const key = msg.map(() => crypto.getRandomValues(new Uint8Array(1))[0]);
const sealed = xor(msg, key), opened = xor(sealed, key);   // ORIGIN again`, note: 'Provably unbreakable if the key is random, as long as the message, and never reused. Claude Shannon proved it in 1949.' },
      { kind: 'transmissions', id: 'intercepts' },
      { kind: 'resources', id: 'challenges', h: 'Labs built to be broken', keys: ['bandit', 'pico', 'cryptopals', 'owasp', 'lfs', 'eater'] },
      { kind: 'calls', keys: ['lab-night'] },
      { kind: 'refs', slugs: ['one-time-pad', 'granville-woods', 'skip-ellis'] }
    ]
  },
  {
    id: 'hall', name: 'THE HALL', foundation: 'II',
    motto: 'Think in systems.',
    describe: 'A hall between two stone columns. A wide screen runs a simulation: cells living and dying by four rules. An atom drawn in light on the far wall.',
    lede: 'The Hall is for intelligence, simulation and the long study of hard questions. Standing here is earned by what you can show, never by time served.',
    blocks: [
      { kind: 'text', id: 'simulation', h: 'Four rules', p: [
        'The screen on the platform runs Conway’s Game of Life. A cell with two or three live neighbours survives. A dead cell with exactly three comes alive. Everything else dies. From that, gliders, oscillators and machines that compute.',
        'The first Hall experiment is a console: five turns to balance evaluation, oversight and capacity in an AI programme, with a log that explains every outcome.'
      ], link: ['Play ASI Console', '/console.html'] },
      { kind: 'text', id: 'questions', h: 'Open questions', p: [
        'How do you tie an AI answer to its evidence? How do you prove the software running is the software that was built? Where do distributed systems break, and how do they heal? How should a city’s public records be read when what matters is how they changed? Pick one and live in it.'
      ] },
      { kind: 'resources', id: 'reading', h: 'Reading room', keys: ['b3b1b', 'fastai', 'ocw', 'euler'] },
      { kind: 'calls', id: 'seminars', keys: ['seminar'] }
    ]
  },
  {
    id: 'workshop', name: 'THE WORKSHOP', foundation: 'III',
    motto: 'Make it. Understand it. Change it.',
    describe: 'Two lit windows into workshops: one bench with a soldering iron and a lamp, one room crowded with circuit boards, a synthesiser, posters and an old monitor. A pegboard of tools on the far wall.',
    lede: 'Hardware, electronics and software you can touch. Every piece on this floor was built here, and the journal says how.',
    blocks: [
      { kind: 'exhibits', id: 'journal', h: 'Build journal', items: [
        ['The tunnel you rode in on', 'Every character on screen casts a ray into a box: rails, sleepers, tiles, lamps. No images, no 3D engine. Pure functions, about 80 lines.', null],
        ['Stations from photographs', 'The scenes in this network are built from reference art cut into murals, posters and windows, converted to coloured blocks and characters, about 500 columns wide.', null],
        ['A PS1 renderer in the browser', 'Vertex snapping, affine textures and dithering in WebGL2, written to replay a real AI engineering run.', '/syntara.html'],
        ['Cities generated from code', 'A build kit, an atlas that reads real biomes, and a renderer that draws every site offline.', '/work/petals-and-peril.html']
      ] },
      { kind: 'code', h: 'From the tunnel: one ray per character', src: `const tWall  = ((sx > 0 ? 1 : -1) - ex) / sx;      // distance to the side wall
const tFloor = sy < 0 ? (FLOOR - ey) / sy : Infinity;
const tCeil  = sy > 0 ? (CEIL - ey) / sy : Infinity;
const d = Math.min(tWall, tFloor, tCeil);          // the first surface the ray meets
const wz = z + d;                                   // how far down the tunnel it is`, note: 'The full source is in js/tb/subway.mjs. Read it, change the constants, ride a different tunnel.' },
      { kind: 'circuit', id: 'bench' },
      { kind: 'resources', id: 'tools', h: 'Build your own', keys: ['eater', 'nand', 'interp'] },
      { kind: 'calls', id: 'bring', keys: ['build-night'] },
      { kind: 'refs', slugs: ['jerry-lawson', 'lewis-latimer', 'garrett-morgan'] }
    ]
  },
  {
    id: 'archive', name: 'THE ARCHIVE', foundation: 'I',
    motto: 'Memory is infrastructure.',
    describe: 'Shelves of old books, a bound volume marked THE ARCHIVE, a tree with circuit roots and a winged ankh drawn in light. Dust drifts in the lamp beams.',
    lede: 'A library where every entry points to others. Pull a thread: from a notched bone to a spaceflight trajectory, from a railway telegraph to the network you are reading this on.',
    blocks: [
      { kind: 'graph', id: 'graph' },
      { kind: 'refs', id: 'entries', slugs: 'all' },
      { kind: 'text', id: 'record', h: 'Add to the record', p: ['Send an entry with sources. It goes up with your name once the sources check out.'], mail: 'Archive entry' },
      { kind: 'resources', h: 'Go deeper', keys: ['schomburg'] }
    ]
  },
  {
    id: 'renaissance', name: 'THE RENAISSANCE', foundation: 'I III',
    motto: 'Culture is something we create.',
    describe: 'A saxophonist on a poster, a magazine cover, and a bookshop with a warm window and the name AUDREY over the door.',
    lede: 'Literature, philosophy, art and music. The Harlem Renaissance built its own magazines, venues and audiences. This platform is a journal in the same spirit, and the bookshop on it is where AUDREY lives.',
    blocks: [
      { kind: 'venues', id: 'venue', ids: ['audrey'] },
      { kind: 'text', id: 'essays', h: 'The first data structure', p: [
        'Around twenty thousand years ago, near the source of the Nile, someone cut grouped notches into a baboon’s fibula. Some read arithmetic in the groups, others a lunar calendar. Either way, someone decided a quantity was worth keeping outside their own head.',
        'Take something from the mind, put it into matter, let it outlast the moment. Every database descends from that bone.'
      ], refs: ['ishango-bone'] },
      { kind: 'text', h: 'Du Bois drew dashboards', p: [
        'For the Paris Exposition of 1900, W. E. B. Du Bois and his students at Atlanta University hand-drew charts of Black life in America: land owned, literacy, work, income. Spirals and bars in bold colour, built to be read at a glance.',
        'They were arguments made out of data, drawn by the people being counted.'
      ], refs: ['du-bois-data'] },
      { kind: 'text', h: 'The spaceship is a studio', p: [
        'Sun Ra said he came from Saturn. Take the costume off and the claim is precise: the future is somewhere you design, and art is how you get there. Someone has to imagine the machine before anyone can build it.'
      ], refs: ['sun-ra', 'afrofuturism'] },
      { kind: 'calls', id: 'salons', keys: ['salon'] },
      { kind: 'compose', id: 'reading' }
    ]
  },
  {
    id: 'frequency', name: 'BLACK FREQUENCY', foundation: 'I III',
    motto: 'Independent radio from underground.',
    describe: 'A radio tower against a city sky, an ON AIR booth with a microphone, a dish antenna and two speaker stacks. Waves ripple out from the tower.',
    lede: 'Music, radio and independent broadcasting. The station is on air whenever you turn it on: a broadcast generated live in your browser.',
    blocks: [
      { kind: 'broadcast', id: 'broadcast' },
      { kind: 'text', id: 'programmes', h: 'Programmes', p: [
        'BUILD LOG: people describing what they made this week and what broke. SIGNAL: new music from the network. ARCHIVE HOUR: readings from the Archive with sources. Each programme starts when its first contributor writes in.'
      ] },
      { kind: 'text', id: 'send', h: 'Send a track', p: ['Original music only, with the rights to share it. Tell us what you made it with.'], mail: 'Black Frequency submission' }
    ]
  },
  {
    id: 'exchange', name: 'THE EXCHANGE', foundation: 'III',
    motto: 'Build it. Own it. Sell it.',
    describe: 'A mural of a city and a modern building at sunset, a ticker scrolling real products, and the AGENCY storefront: black glass, a pink sign, yellow racing stripes, three mannequins.',
    lede: 'Black enterprise, ownership and entrepreneurship. These are real products that real people paid for or ran their business on, with what each one taught.',
    blocks: [
      { kind: 'venues', id: 'venue', ids: ['agency'] },
      { kind: 'exhibits', id: 'owned', h: 'On the floor', items: [
        ['Sold by subscription, every month', 'Secretariat: trading automation sold to hundreds of customers. A product is a promise you renew every billing cycle.', '/index.html#secretariat'],
        ['The platform a business runs on', 'ClaimetApp: six years inside one firm’s operations, turning field evidence into insurance documents.', '/work/claimetapp.html'],
        ['Infrastructure underneath', 'Syntara: an environment where AI does real engineering on real repositories.', '/work/syntara.html'],
        ['A market you stand in', 'Courier Radar: a positioning model for delivery couriers, built from lived idle time.', '/work/courier-radar.html'],
        ['Rails you build once', 'Memberships, subscriptions and referrals as one on-chain system any product can plug into.', '/index.html#web3-membership']
      ] },
      { kind: 'text', id: 'ledger', h: 'Builders before us', p: [
        'Emmit McHenry co-founded Network Solutions, which ran .com registration as the commercial internet grew. John Henry Thompson invented Lingo, the scripting language behind a generation of interactive media.'
      ], refs: ['emmit-mchenry', 'john-henry-thompson'] }
    ]
  },
  {
    id: 'guild', name: 'THE GUILD', foundation: 'I II III',
    motto: 'Excellence in every discipline.',
    describe: 'Seven banners hang along the platform: engineering, medicine, law, science, architecture, business and the arts, each with its own emblem.',
    lede: 'The Guild is for Black professionals who hold themselves to a high standard in any field. It runs on mentorship, study and honest feedback.',
    blocks: [
      { kind: 'disciplines', id: 'disciplines' },
      { kind: 'text', id: 'standard', h: 'The standard', p: [
        'Know your field’s fundamentals cold. Keep a record of your work. Teach one person a year. Tell the truth about what you can do. Help the next person in.'
      ] },
      { kind: 'calls', id: 'call', keys: ['guild-circle'] },
      { kind: 'resources', h: 'Organisations doing this work', keys: ['nsbe', 'devcolor', 'bgc'] }
    ]
  },
  {
    id: 'network', name: 'THE NETWORK', foundation: 'I II III',
    motto: 'The next station is yours.',
    describe: 'A globe drawn in light, a dish antenna and a big map of all five lines with signals moving along them.',
    lede: 'The network grows by contribution. Nobody is listed here yet because nobody has been asked yet. Pick the path that fits what you make.',
    blocks: [
      { kind: 'signal', id: 'signal' },
      { kind: 'paths', id: 'paths', items: [
        ['ENGINEERS', 'A repository, a tool or a fix. Open source welcome.', 'Engineering contribution'],
        ['HACKERS', 'A write-up of an authorised lab, a defence you built, or a disclosure you handled properly.', 'Code Black write-up'],
        ['RESEARCHERS', 'A question for the Hall, with the reading that led you to it.', 'Research question'],
        ['ARTISTS & DESIGNERS', 'A treatment of the insignia or a poster for the Depot.', 'Artifact submission'],
        ['FILMMAKERS & MUSICIANS', 'Score a station. Cut a teaser. Send a track.', 'Sound or film'],
        ['FOUNDERS', 'A product you own, or a problem you want to own the answer to.', 'Enterprise exhibit'],
        ['PROFESSIONALS', 'Join a Guild circle in your discipline.', 'Guild circle'],
        ['WRITERS', 'An Archive entry with sources, or an essay for the Renaissance.', 'Archive entry']
      ] },
      { kind: 'pass', id: 'pass' }
    ]
  },
  {
    id: 'depot', name: 'THE DEPOT', foundation: 'III',
    motto: 'Take something with you.',
    describe: 'A wall of the insignia in a dozen treatments, a symbol sheet, a battered case stencilled TRANSMISSION_001, a mural of the mark on a corridor wall and a large poster.',
    lede: 'The insignia, fourteen treatments, twelve posters and wallpapers. All drawn live from the same rules, all free to download, wear and share.',
    blocks: [{ kind: 'insignia', id: 'insignia' }, { kind: 'posters', id: 'posters' }, { kind: 'wallpapers', id: 'wallpapers' }, { kind: 'compose', id: 'generator' }]
  },
  {
    id: 'studio', name: 'THE STUDIO', foundation: 'III',
    motto: 'Independent film, animation and original worlds.',
    describe: 'A picture house with chasing bulbs and LUCID in lights. Beside it, a screening room behind a wall of televisions full of static, WILTED over the door. A clapperboard on the end wall.',
    lede: 'The Studio makes films, animation and original intellectual property. Two of its worlds have rooms on this platform. Walk in.',
    blocks: [
      { kind: 'venues', id: 'venues', ids: ['lucid', 'wilted'] },
      { kind: 'text', id: 'slate', h: 'On the slate', p: [
        'Every venue in the network has its own title sequence, poster and sound, made here. Animators, editors, composers and sound designers: the Studio is taking collaborators.'
      ], mail: 'Studio collaboration' }
    ]
  },
  {
    id: 'arcade', name: 'ARCADE BLACK', foundation: 'II III',
    motto: 'Reality is a medium.',
    describe: 'Rows of arcade cabinets with games running on their screens. Between them, a dark alcove where a crystal on a plinth throws colours across the floor. CRYSTAL is written above it.',
    lede: 'Games are simulations you can play. Every cabinet here runs, and one of them is yours to play right now.',
    blocks: [
      { kind: 'venues', id: 'venue', ids: ['crystal'] },
      { kind: 'game', id: 'play' },
      { kind: 'exhibits', id: 'machines', h: 'The machines', items: [
        ['ASI CONSOLE', 'Five turns to balance evaluation, oversight and capacity, with a decision log you can audit.', '/console.html'],
        ['PROCEDURAL CITIES', 'Walled cities, villages and estates assembled by code and placed by an atlas that reads the land.', '/work/petals-and-peril.html'],
        ['THE TERMINAL', 'Press ` anywhere down here. The network is a filesystem, and the transmissions decode from the command line.', null]
      ] },
      { kind: 'refs', slugs: ['jerry-lawson'] }
    ]
  },
  {
    id: 'district', name: 'THE DISTRICT', foundation: 'III',
    motto: 'Interactive worlds.',
    describe: 'An arched gate hung with lanterns, PETALS & PERIL across the top and petals drifting through. Game stalls glowing in a row. A brass booth with turning gears, STEAMWEAVER over a board of symbols.',
    lede: 'The gaming district. Petals & Peril and Steamweaver have their gates here. Game nights start when enough people write in.',
    blocks: [
      { kind: 'venues', id: 'venues', ids: ['petals', 'steamweaver'] },
      { kind: 'calls', id: 'nights', keys: ['game-night', 'jam'] }
    ]
  },
  {
    id: 'horizon', name: 'HORIZON', foundation: 'I II III',
    motto: 'What comes after dependence?',
    describe: 'A red sun behind a black skyline. A figure in a visor looking up. A poster of a future city. A stepped pyramid drawn in light.',
    lede: 'Most communities run on technology they do not own. Horizon is a long-term engineering programme about changing that. Its details stay below ground. The question is public.',
    blocks: [
      { kind: 'text', id: 'question', h: 'The question', p: [
        'What would it take for a community to own every layer it depends on: communication, computing, money, identity, memory and governance?'
      ] },
      { kind: 'theses', id: 'study', items: [
        ['Sovereignty is a stack.', 'Independence at one layer is borrowed from whoever controls the layer underneath.'],
        ['Education is the first infrastructure.', 'No system outlasts the people who understand it.'],
        ['Intelligent systems should answer to the people they serve.', 'Models built on a community’s knowledge should be inspectable by that community.'],
        ['Distribution is engineering.', 'Discovery and payment decide whose work survives. Those are systems, and systems can be built.'],
        ['Build for the long horizon.', 'Infrastructure is what remains after its founders are gone.']
      ] },
      { kind: 'text', id: 'long', h: 'The long build', p: ['This programme reports here when there is something real to show.'] }
    ]
  }
];

// Programming that runs through the network. Each one starts when people write in.
// Status is stated plainly: nothing here has happened until it has.
export const CALLS = {
  residency: { h: '30-DAY RESIDENCY · COHORT 01', p: 'Full time, free, one month. Forming now.', at: 'academy' },
  'nand-group': { h: 'STUDY GROUP · NAND TO TETRIS', p: 'Build a computer from one gate, together, one chapter a week.', at: 'academy' },
  'math-group': { h: 'STUDY GROUP · MATHEMATICS', p: 'Proofs, linear algebra and probability, worked on paper.', at: 'academy' },
  'lab-night': { h: 'LAB NIGHT · CODE BLACK', p: 'OverTheWire and picoCTF, side by side, with write-ups after.', at: 'code-black' },
  seminar: { h: 'SEMINAR · THE HALL', p: 'One open question, one reading, one evening of argument.', at: 'hall' },
  'build-night': { h: 'BUILD NIGHT · THE WORKSHOP', p: 'Bring a build. Show it working or show where it broke.', at: 'workshop' },
  salon: { h: 'SALON · THE RENAISSANCE', p: 'Readings, music and argument. Bring something you made.', at: 'renaissance' },
  'guild-circle': { h: 'GUILD CIRCLE', p: 'Small groups by discipline: mentorship, study and honest review.', at: 'guild' },
  'game-night': { h: 'GAME NIGHT · THE DISTRICT', p: 'Play, then take the game apart and talk about how it works.', at: 'district' },
  jam: { h: 'GAME JAM', p: 'A weekend, a theme, a finished game.', at: 'district' },
  hackathon: { h: 'HACKATHON', p: 'Teams across disciplines building for a real problem.', at: 'network' }
};

// ── TEASERS ─────────────────────────────────────────────────────────────────────
// The creative universes, as places in the network. Public teaser material only:
// a title, an atmosphere, broad themes, one question, a status. Do not add characters,
// plot, mechanics, cosmology, maps or manuscript text here or anywhere in this repository.
export const VENUES = [
  {
    id: 'lucid', name: 'LUCID', at: 'studio', place: 'The cinema',
    color: '#d6e6ff', sound: 'lucid',
    atmosphere: 'Silver light on a black screen. A projector beam full of dust. The quiet before the picture starts.',
    themes: ['Perception', 'Waking', 'Clarity'],
    question: 'How do you know you are awake?',
    status: 'IN DEVELOPMENT',
    describe: 'Inside the LUCID cinema: a wide screen between red curtains, a projector beam crossing the dark, three rows of empty seats.'
  },
  {
    id: 'wilted', name: 'WILTED', at: 'studio', place: 'The screening room',
    color: '#a6ffb2', sound: 'wilted',
    atmosphere: 'A room of televisions, every one tuned slightly wrong. Tape hiss. One chair facing all of them.',
    themes: ['Memory', 'Distortion', 'Return'],
    question: 'Have you seen this before?',
    status: 'IN DEVELOPMENT',
    describe: 'Inside the WILTED screening room: a wall of thirty-six televisions showing static, rolling bars of interference, a single chair facing them.'
  },
  {
    id: 'audrey', name: 'AUDREY', at: 'renaissance', place: 'The bookshop',
    color: '#ffcf8a', sound: 'audrey',
    atmosphere: 'Rain on the window. Shelves to the ceiling. One lamp lit over one book on the table.',
    themes: ['Interior lives', 'Language', 'Time'],
    question: 'Who is Audrey?',
    status: 'IN DEVELOPMENT',
    describe: 'Inside the AUDREY bookshop: shelves from floor to ceiling, rain on the window, a reading lamp over a single book on the table, an empty armchair.'
  },
  {
    id: 'crystal', name: 'CRYSTAL', at: 'arcade', place: 'The installation',
    color: '#bff6ff', sound: 'crystal',
    atmosphere: 'A dark room. One crystal on a plinth, turning light into colour across the floor.',
    themes: ['Light', 'Structure', 'Reflection'],
    question: 'What does it show you?',
    status: 'IN DEVELOPMENT',
    describe: 'Inside the CRYSTAL installation: a faceted crystal on a plinth in a dark room, spectra thrown across the floor, two visitors looking up at it.'
  },
  {
    id: 'petals', name: 'PETALS & PERIL', at: 'district', place: 'The district gate',
    color: '#ff7a8a', sound: 'petals',
    atmosphere: 'Lanterns over a street of stalls. Petals in the air. Something waiting past the last light.',
    themes: ['Company', 'Courage', 'Craft'],
    question: 'Who will you bring?',
    status: 'IN DEVELOPMENT',
    describe: 'Inside the Petals & Peril district: a street of lantern-lit stalls with games glowing in them, petals drifting down.'
  },
  {
    id: 'steamweaver', name: 'STEAMWEAVER', at: 'district', place: 'The brass booth',
    color: '#d8a54a', sound: 'steamweaver',
    atmosphere: 'Brass, steam and turning gears. A board of symbols that light up one at a time.',
    themes: ['Language', 'Learning', 'Machines'],
    question: 'Can you read it yet?',
    status: 'IN DEVELOPMENT',
    describe: 'Inside the Steamweaver booth: brass pipes, turning gears and a board of symbols lighting up one by one.'
  },
  {
    id: 'agency', name: 'AGENCY', at: 'exchange', place: 'The store',
    color: '#ff2e88', sound: 'agency',
    atmosphere: 'Black on black. Neon pink. Yellow stripes cut for speed. Engines somewhere close.',
    themes: ['Motorsport', 'Streetwear', 'Control'],
    question: 'Who is driving?',
    status: 'FIRST DROP IN DEVELOPMENT',
    describe: 'Inside the AGENCY store: a pink neon sign, yellow racing stripes, mannequins in black jackets and a rail of clothes over a chequered floor.'
  }
];

// ── THE SIGNAL ──────────────────────────────────────────────────────────────────
// What came out of the network, newest first. Every dated entry happened and links to the
// thing itself. Open calls are listed separately (CALLS) and carry no dates.
export const SIGNAL = [
  { date: '2026-12-14', kind: 'BUILD', title: 'TRIPLE BLACK System 01 opens', body: 'Seventeen stations, seven venues, five lines. Every platform drawn in ASCII from reference art, every ride a ray-cast tunnel.', href: '/3blak/' },
  { date: '2026-12-14', kind: 'DROP', title: 'Seven title sequences', body: 'LUCID, WILTED, AUDREY, CRYSTAL, Petals & Peril, Steamweaver and AGENCY each get a sequence, a poster and a sound.', href: '/3blak/studio.html#venues' },
  { date: '2026-12-14', kind: 'PUBLICATION', title: 'The Manifesto: twelve commitments', body: 'Short enough to check us against.', href: '/3blak/manifesto.html#theses' },
  { date: '2026-12-14', kind: 'BUILD', title: 'Platforms you can walk', body: 'Drag, swipe or use the arrow keys. Boards flip, terminals type, people walk the platforms.', href: '/3blak/workshop.html#journal' },
  { date: '2026-12-14', kind: 'CHALLENGE', title: 'Six intercepted transmissions', body: 'Base64, binary, ROT13, Morse, hex and a shift cipher, spread across six stations. Decode all six.', href: '/3blak/code-black.html#intercepts' },
  { date: '2026-12-14', kind: 'DROP', title: 'Twelve posters, fourteen treatments', body: 'The insignia system, free at phone and desktop sizes.', href: '/3blak/depot.html#posters' },
  { date: '2026-12-14', kind: 'BUILD', title: 'A ray-cast subway tunnel in 80 lines', body: 'One ray per character. Rails, sleepers, tiles, lamps.', href: '/3blak/workshop.html#journal' },
  { date: '2026-12-14', kind: 'PUBLICATION', title: 'Three essays in the Renaissance', body: 'The first data structure. Du Bois drew dashboards. The spaceship is a studio.', href: '/3blak/renaissance.html#essays' },
  { date: '2026-12-13', kind: 'PUBLICATION', title: 'Four case studies with measured results', body: 'Syntara, ClaimetApp, Courier Radar and BlueWayve, with screenshots.', href: '/index.html#work' },
  { date: '2026-12-13', kind: 'BUILD', title: 'An ASCII portal and warp', body: 'Syntara opens through a portal drawn in the same characters as everything else.', href: '/syntara.html' },
  { date: '2026-12-11', kind: 'BUILD', title: 'Components drawn as what they do', body: 'Every part of Syntara’s architecture rendered as its function.', href: '/syntara.html' },
  { date: '2026-12-10', kind: 'BUILD', title: 'A PS1-style replay of an AI engineering run', body: 'Run 8a737927, replayed in a renderer written from scratch.', href: '/syntara.html' },
  { date: '2026-12-10', kind: 'BUILD', title: '3D ASCII terrain', body: 'The landscape on the surface, one glyph per cell.', href: '/index.html' },
  { date: '2026-12-10', kind: 'RESEARCH', title: 'Open questions for the Hall', body: 'Evidence-tied AI answers, reproducible builds, self-healing distributed systems, change-aware public records.', href: '/3blak/hall.html#questions' }
];

// Announcements read out on the platforms. Plain facts about the network.
export const ANNOUNCEMENTS = [
  'The Academy residency is forming its first cohort. Write in from the Academy platform.',
  'Six transmissions are loose in the network. Line 01 for Code Black.',
  'Now showing at the Studio: LUCID and WILTED. Line 04.',
  'The AUDREY bookshop is on the Renaissance platform. Line 02.',
  'Mind the gap between what you know and what you can build.',
  'Lab night at Code Black starts when the first five write in.',
  'Black Frequency is on air when you turn it on. Line 02, last stop.',
  'The Depot is giving away posters. Take one.',
  'Line 05 to Horizon is uncharted. Ride at your own risk.'
];

// The Archive: entries with cross-references. `refs` are other archive slugs or station ids.
export const ARCHIVE = [
  { slug: 'ishango-bone', title: 'The Ishango bone', era: 'c. 20,000 years ago', tag: 'ORIGIN', body: 'A baboon fibula found near Ishango, in today’s Democratic Republic of the Congo, carved with grouped notches. Some researchers read arithmetic in the groupings, others a calendar. Either way, it is one of the oldest known records of counting.', refs: ['banneker', 'du-bois-data', 'renaissance'] },
  { slug: 'timbuktu', title: 'The manuscripts of Timbuktu', era: '13th–19th centuries', tag: 'ORIGIN', body: 'Hundreds of thousands of manuscripts on astronomy, mathematics, medicine and law, kept in family libraries for centuries. In 2012 and 2013 librarians smuggled much of the collection to safety to save it from destruction.', refs: ['ishango-bone', 'archive'] },
  { slug: 'banneker', title: 'Benjamin Banneker', era: '1731–1806', tag: 'MIND', body: 'Built a striking wooden clock largely from his own study of a pocket watch, published astronomical almanacs, and assisted the survey of the federal district that became Washington, D.C.', refs: ['ishango-bone', 'katherine-johnson'] },
  { slug: 'lewis-latimer', title: 'Lewis Latimer', era: '1848–1928', tag: 'BODY', body: 'Draftsman and inventor. He drew patent drawings for the telephone and patented an improved process for manufacturing carbon filaments, which made electric lamps last longer and cost less.', refs: ['granville-woods', 'workshop'] },
  { slug: 'granville-woods', title: 'Granville T. Woods', era: '1856–1910', tag: 'MIND', body: 'Held dozens of patents in electrical and railway engineering, including a telegraph system that let moving trains communicate with stations. The underground you are riding owes him a lineage.', refs: ['lewis-latimer', 'garrett-morgan', 'code-black'] },
  { slug: 'garrett-morgan', title: 'Garrett Morgan', era: '1877–1963', tag: 'BODY', body: 'Patented a safety hood used in rescues and a three-position traffic signal. Infrastructure that keeps people alive is a form of authorship.', refs: ['granville-woods', 'workshop'] },
  { slug: 'du-bois-data', title: 'Du Bois’s data portraits', era: '1900', tag: 'ORIGIN', body: 'Hand-drawn charts of Black American life made by W. E. B. Du Bois and students at Atlanta University for the Paris Exposition. Bold, modern and argumentative: data visualisation decades ahead of its time.', refs: ['ishango-bone', 'renaissance'] },
  { slug: 'harlem-renaissance', title: 'The Harlem Renaissance', era: '1920s–1930s', tag: 'ORIGIN', body: 'A flowering of Black literature, music, art and thought centred in Harlem. It built its own publications and venues, and argued its way into the centre of American culture.', refs: ['sun-ra', 'renaissance'] },
  { slug: 'katherine-johnson', title: 'Katherine Johnson', era: '1918–2020', tag: 'MIND', body: 'NASA mathematician who calculated trajectories for the first American human spaceflights, and checked the electronic computer’s orbital calculations for John Glenn’s flight in 1962.', refs: ['dorothy-vaughan', 'gladys-west', 'banneker'] },
  { slug: 'dorothy-vaughan', title: 'Dorothy Vaughan', era: '1910–2008', tag: 'MIND', body: 'Led NASA’s West Area Computing unit. When electronic computers arrived, she taught herself and her team FORTRAN rather than be replaced by the machine.', refs: ['katherine-johnson', 'annie-easley', 'academy'] },
  { slug: 'annie-easley', title: 'Annie Easley', era: '1933–2011', tag: 'MIND', body: 'Computer scientist at NASA who wrote software for the Centaur upper-stage rocket and worked on energy research.', refs: ['dorothy-vaughan', 'gladys-west'] },
  { slug: 'gladys-west', title: 'Gladys West', era: 'b. 1930', tag: 'MIND', body: 'Mathematician whose models of the precise shape of the Earth became part of the foundation for GPS.', refs: ['katherine-johnson', 'annie-easley'] },
  { slug: 'roy-clay', title: 'Roy L. Clay Sr.', era: '1929–2024', tag: 'BODY', body: 'Led the team that developed Hewlett-Packard’s first minicomputer, the HP 2116A, and later helped Black engineers and entrepreneurs into Silicon Valley.', refs: ['mark-dean', 'exchange'] },
  { slug: 'jerry-lawson', title: 'Jerry Lawson', era: '1940–2011', tag: 'BODY', body: 'Led the engineering of the Fairchild Channel F, the home console that made interchangeable game cartridges the standard way to play.', refs: ['mark-dean', 'arcade', 'workshop'] },
  { slug: 'skip-ellis', title: 'Clarence “Skip” Ellis', era: '1943–2014', tag: 'MIND', body: 'The first African American to earn a PhD in computer science, in 1969. His work on groupware and operational transformation underlies how documents are edited together in real time.', refs: ['mark-dean', 'code-black'] },
  { slug: 'mark-dean', title: 'Mark Dean', era: 'b. 1957', tag: 'BODY', body: 'IBM engineer who co-developed the ISA bus that let personal computers accept add-on cards, holds three of the original nine IBM PC patents, and led the team behind the first gigahertz CMOS processor chip.', refs: ['roy-clay', 'jerry-lawson', 'skip-ellis'] },
  { slug: 'marian-croak', title: 'Marian Croak', era: 'b. 1955', tag: 'MIND', body: 'Engineer with hundreds of patents, central to making voice over IP work at scale: the technology that carries a phone call as packets across the internet.', refs: ['granville-woods', 'skip-ellis'] },
  { slug: 'emmit-mchenry', title: 'Emmit McHenry', era: 'b. 1943', tag: 'BODY', body: 'Co-founder of Network Solutions, which ran domain registration for .com as the commercial internet grew.', refs: ['john-henry-thompson', 'exchange'] },
  { slug: 'john-henry-thompson', title: 'John Henry Thompson', era: 'b. 1959', tag: 'MIND', body: 'Inventor of Lingo, the scripting language of Macromedia Director, which powered a generation of CD-ROMs and early interactive media.', refs: ['emmit-mchenry', 'jerry-lawson'] },
  { slug: 'sun-ra', title: 'Sun Ra', era: '1914–1993', tag: 'ORIGIN', body: 'Composer and bandleader who presented the future, and outer space, as a place Black people could design for themselves. His Arkestra was a band, a household and an experiment in sound.', refs: ['afrofuturism', 'harlem-renaissance'] },
  { slug: 'afrofuturism', title: 'Afrofuturism', era: 'named 1993', tag: 'ORIGIN', body: 'The critic Mark Dery named it in 1993, but the tradition is older: Black artists and thinkers imagining futures with technology, mythology and history braided together.', refs: ['sun-ra', 'horizon'] },
  { slug: 'one-time-pad', title: 'The one-time pad', era: '1882 / 1917 / 1949', tag: 'MIND', body: 'A cipher that is provably unbreakable when its key is random, as long as the message, and never reused. Claude Shannon proved its perfect secrecy in 1949. Every modern cipher is an attempt to get close to it with less key.', refs: ['skip-ellis', 'code-black'] },
  { slug: 'nand-to-os', title: 'From one gate to a computer', era: 'any day you choose', tag: 'MIND', body: 'Every digital computer can be built from a single kind of logic gate, NAND. Build the gates, then an adder, memory, a processor, an assembler, a compiler and an operating system. The nand2tetris course walks every step.', refs: ['code-black', 'academy', 'jerry-lawson'] }
];

// Intercepted transmissions. Each is encoded at build time with a real scheme and decoded
// in the browser, by the tap-to-decode control or by `decode <n>` in the terminal. The
// last letter of each message, in order, spells the word that opens the sublevel.
export const TRANSMISSIONS = [
  { n: '01', at: 'central', scheme: 'base64', text: 'YOU TOOK THE TRAIN DOWN. KEY E' },
  { n: '02', at: 'code-black', scheme: 'binary', text: 'READ THE MACHINE. KEY N' },
  { n: '03', at: 'archive', scheme: 'rot13', text: 'MEMORY IS INFRASTRUCTURE. KEY G' },
  { n: '04', at: 'workshop', scheme: 'morse', text: 'MAKE IT HOLD. KEY I' },
  { n: '05', at: 'exchange', scheme: 'hex', text: 'OWN THE RAILS. KEY N' },
  { n: '06', at: 'arcade', scheme: 'caesar7', text: 'REALITY IS A MEDIUM. KEY E' }
];
export const SUBLEVEL_KEY = 'engine';

// The poster system: twelve compositions, each with its own layout in js/tb/art.mjs.
export const POSTERS = [
  { n: '01', title: 'INFORMATION IS POWER', kind: 'publication', sub: 'Industrial hacker publication' },
  { n: '02', title: 'BEGIN A NEW ERA OF REALITY', kind: 'manifesto', sub: 'Futurist manifesto' },
  { n: '03', title: 'BLACK INTELLECTUAL EXCELLENCE', kind: 'editorial', sub: 'Editorial renaissance' },
  { n: '04', title: 'WE ENGINEER THE FUTURE', kind: 'computational', sub: 'Computational typography' },
  { n: '05', title: 'ORIGIN / MIND / BODY', kind: 'triptych', sub: 'Philosophical triptych' },
  { n: '06', title: 'TRANSMISSION 001', kind: 'bulletin', sub: 'Underground information bulletin' },
  { n: '07', title: 'KNOWLEDGE BELONGS TO THOSE WHO MASTER IT', kind: 'publishing', sub: 'Independent publishing' },
  { n: '08', title: 'THE BLACK WORKSHOP', kind: 'workshop', sub: 'Electronics and DIY engineering' },
  { n: '09', title: 'CULTURE IS SOMETHING WE CREATE', kind: 'artistic', sub: 'Artistic manifesto' },
  { n: '10', title: 'TRIPLE BLACKNESS', kind: 'monument', sub: 'Black on black' },
  { n: '11', title: 'HUMAN / MACHINE / IMAGINATION', kind: 'machine', sub: 'Experimental technological artwork' },
  { n: '12', title: 'JOIN THE REVOLUTION', kind: 'invitation', sub: 'A ticket into the network' }
];

// The fourteen treatments of the insignia.
export const TREATMENTS = [
  ['solid', 'Solid'], ['reversed', 'Reversed'], ['outline', 'Outline construction'], ['circuit', 'Circuit trace'],
  ['pixel', 'Pixel transmission'], ['ascii', 'Terminal ASCII'], ['halftone', 'Halftone print'], ['signal', 'Animated signal'],
  ['fragment', 'Fragmented geometry'], ['emboss', 'Embossed black on black'], ['stencil', 'Industrial stencil'],
  ['lockscreen', 'Lock screen'], ['projection', 'Architectural projection'], ['assemble', 'Assembling in motion']
];

export const CONTACT = 'galaxielsaga@gmail.com';
