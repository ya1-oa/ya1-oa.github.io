// TRIPLE BLACK: the underground beneath Meridian. A transit network whose stations are the
// institutions of the movement. Every page under /3blak/ is generated from this file by
// tools/build.mjs; the runtime (js/tb/world.mjs) reads the same data for the terminal, the
// transmissions, the transit pass and the artifacts.
//
// Adding to the world: add a station (and put it on a line), an archive entry (with `refs`
// to other entries or stations), a transmission or a poster. Nothing here names private
// people, creative IP or the confidential infrastructure research.

export const TB = {
  name: 'TRIPLE BLACK',
  short: '3BLAK',
  tagline: 'BEGIN A NEW ERA OF REALITY.',
  call: 'JOIN THE REVOLUTION.',
  signal: 'THERE IS ANOTHER SIDE TO THIS.',
  axiom: ['THE FUTURE IS NOT INHERITED.', 'IT IS ENGINEERED.'],
  foundations: [
    { n: 'I', name: 'ORIGIN', words: ['Cultural memory', 'Ancestry', 'Identity', 'History', 'Self-knowledge'], line: 'Origin informs the mind.' },
    { n: 'II', name: 'MIND', words: ['Mathematics', 'Science', 'Engineering', 'Philosophy', 'Computer systems', 'Cryptography'], line: 'The mind directs creation.' },
    { n: 'III', name: 'BODY', words: ['Creation', 'Discipline', 'Art', 'Enterprise', 'Invention'], line: 'Creation transforms reality.' }
  ]
};

// The network. Colours are restrained industrial neon on black.
export const LINES = [
  { id: 'L1', n: '01', name: 'Knowledge & Technology', color: '#3dff9a', stops: ['central', 'academy', 'code-black', 'workshop'] },
  { id: 'L2', n: '02', name: 'Origin & Culture', color: '#ffb000', stops: ['central', 'manifesto', 'archive', 'renaissance'] },
  { id: 'L3', n: '03', name: 'Enterprise & Mastery', color: '#ff6a4d', stops: ['central', 'exchange', 'network'] },
  { id: 'L4', n: '04', name: 'Creation & Imagination', color: '#3ad7ff', stops: ['central', 'depot', 'arcade', 'workshop'] },
  { id: 'L5', n: '05', name: 'Uncharted Network', color: '#e8e6df', stops: ['central', 'horizon', 'network'], uncharted: true }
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

// Stations. `blocks` are rendered in order. Block kinds:
//   text {h?, p[]}            theses {items[]}           foundations {}
//   resources {h, keys[]}     exhibits {h, items[]}      code {h, lang, src, note}
//   vm {}                     ladder {steps[]}           refs {slugs[]}
//   insignia {}               posters {}                 wallpapers {}
//   paths {items[]}           pass {}                    circuit {}
//   compose {}                field {}                   graph {}
export const STATIONS = [
  {
    id: 'central', name: 'CENTRAL', title: 'The Signal', foundation: 'I II III',
    motto: 'The entrance to the underground.',
    lede: 'You found the door. Most people walk past it every day. Beneath the surface there is a network: stations for those who study, those who build, those who remember and those who sell what they make. Every line leads somewhere real.',
    blocks: [{ kind: 'foundations' }]
  },
  {
    id: 'manifesto', name: 'THE MANIFESTO', title: 'What we hold', foundation: 'I',
    motto: 'Knowledge is a form of independence.',
    lede: 'A movement is a set of commitments you can be held to. These are ours.',
    blocks: [
      { kind: 'theses', items: [
        ['We do not consume technology. We read it.', 'Every system was written by someone. Every one of them can be read: its source, its protocol, its assumptions. Reading is where independence starts.'],
        ['The machine is not a mystery.', 'A computer is gates, clocks and memory arranged with intention. Learn the arrangement and the mystique evaporates. What remains is a tool, and tools belong to whoever learns them.'],
        ['Blackness is an origin of thought, not a limitation of possibility.', 'We come from people who counted on bone, charted stars, built clocks from wood and computed orbits by hand. That is not heritage to admire from a distance. It is a method to continue.'],
        ['Mastery is slow, and we choose it anyway.', 'Shortcuts produce dependence. We would rather spend a year understanding a thing than a lifetime renting it.'],
        ['Ownership is the second half of skill.', 'Building for others is honourable. Building what you own is how a community accumulates. We learn how products, companies and intellectual property are made, so that we can make them.'],
        ['Culture is something we create.', 'We do not wait to be represented. We publish, record, film, design and engineer the culture we want to live inside.'],
        ['We defend before we attack.', 'Understanding how systems fail is power. We use it to protect: our people, our data, our infrastructure. Every exploit we study is a defence we can build.'],
        ['We share what we learn.', 'Knowledge hoarded dies with its keeper. Knowledge taught compounds. Every station in this network exists to pass something on.'],
        ['We inherit history. We engineer what comes next.', 'The future is not a place we are taken. It is a thing we build, line by line, in the open.']
      ] },
      { kind: 'foundations' },
      { kind: 'text', h: 'Why three', p: [
        'Origin without mind is nostalgia. Mind without body is theory that never ships. Body without origin is production without purpose. TRIPLE BLACK is the refusal to choose between them: we remember, we understand, and we make. Three times over, black.'
      ] }
    ]
  },
  {
    id: 'academy', name: 'THE ACADEMY', title: 'Enter as a student. Leave as an engineer.', foundation: 'II',
    motto: 'Enter as a student. Leave as an engineer.',
    lede: 'A school with no tuition and no ceiling. The method is staged independence: each step removes a layer of support until you can do the work alone, and then you defend it.',
    blocks: [
      { kind: 'ladder', steps: [
        ['STUDY', 'Read a worked solution until you can explain every line.'],
        ['TYPE', 'Type it out by hand. Your fingers learn what your eyes skimmed.'],
        ['ASSEMBLE', 'Rebuild it from the pieces without looking.'],
        ['GENERATE', 'Solve a new problem of the same shape from a blank page.'],
        ['EXTEND', 'Add something the original never did.'],
        ['DEFEND', 'Find how it breaks, then make it hold.']
      ] },
      { kind: 'text', h: 'Earned standing', p: [
        'In the Hall, rooms open when you demonstrate a skill, not when time passes. Standing is a record of what you can do. Play the first experiment: five turns to balance evaluation, oversight and capacity, with a decision log that explains every outcome.'
      ], link: ['Play ASI Console', '/console.html'] },
      { kind: 'resources', h: 'The free curriculum', keys: ['cs50', 'missing', 'nand', 'ostep', 'interp', 'ocw', 'euler', 'b3b1b', 'fastai'] },
      { kind: 'text', h: 'Research questions', p: [
        'How should a city’s public information be read when what matters is how it changed? What does it take to see what a network is doing as it happens? Where do distributed systems break, and how do they recover on their own? How can an AI answer be tied to its evidence? How do you prove the software running is the software that was built? These are the residency’s questions. Pick one. Live in it for a year.'
      ] },
      { kind: 'refs', slugs: ['nand-to-os', 'katherine-johnson', 'dorothy-vaughan'] }
    ]
  },
  {
    id: 'code-black', name: 'CODE BLACK', title: 'Understand the machine.', foundation: 'II',
    motto: 'Understand the machine.',
    lede: 'The hacker division. Not vandals: readers of systems. We take machines apart to learn how they think, and we put the knowledge to work defending the people who depend on them. Everything here is legal, authorised and meant to be tried.',
    blocks: [
      { kind: 'text', h: 'A computer you can hold in your head', p: [
        'Below is a complete machine: eight instructions, a stack and a program counter. It runs in your browser. Step through it and watch a program become arithmetic. Every computer you will ever use is this idea, made faster.'
      ] },
      { kind: 'vm' },
      { kind: 'code', h: 'Fragment 01: XOR is the whole trick', lang: 'js', src: `// The one-time pad, in four lines. XOR a message with a key of equal length.
// XOR the result with the same key and the message comes back.
const xor = (a, b) => a.map((x, i) => x ^ b[i]);
const msg = [...new TextEncoder().encode('ORIGIN')];
const key = msg.map(() => crypto.getRandomValues(new Uint8Array(1))[0]);
const sealed = xor(msg, key);            // unreadable without the key
const opened = xor(sealed, key);         // ORIGIN again`, note: 'Perfect secrecy, proven by Claude Shannon in 1949, as long as the key is truly random, as long as the message, and never reused. Every rule after that is engineering.' },
      { kind: 'code', h: 'Fragment 02: read before you trust', lang: 'sh', src: `# What is this machine actually talking to?
ss -tunap            # every open connection and the process behind it
lsof -i -P -n        # the same, from the file side
journalctl -p warning --since today   # what went wrong while you weren't looking`, note: 'Defence starts with observation. Know what normal looks like on your own machine before you go looking for anything else.' },
      { kind: 'text', h: 'The ethic', p: [
        'Break only what you own or have written permission to test. Report what you find to the people who can fix it. Teach the defence alongside the attack. A skill that harms the community it came from is not mastery. It is betrayal with good tooling.'
      ] },
      { kind: 'resources', h: 'Authorised laboratories', keys: ['bandit', 'pico', 'cryptopals', 'owasp', 'lfs', 'eater'] },
      { kind: 'refs', slugs: ['one-time-pad', 'granville-woods', 'skip-ellis'] }
    ]
  },
  {
    id: 'workshop', name: 'THE WORKSHOP', title: 'Make things with your own hands.', foundation: 'III',
    motto: 'Make it. Understand it. Modify it. Invent it.',
    lede: 'The physical side of the hacker philosophy. Here knowledge becomes objects: circuits, renderers, generators, interfaces. Touch the circuit. Run the generator. Every piece on this floor was made, not bought.',
    blocks: [
      { kind: 'circuit' },
      { kind: 'compose' },
      { kind: 'exhibits', h: 'On the bench', items: [
        ['A PS1 renderer in the browser', 'Vertex snapping, affine textures and dithering, written from scratch in WebGL2 to replay a real AI engineering run.', '/syntara.html'],
        ['Cities generated from code', 'A build kit, a world atlas that reads real biomes, and an offline renderer that draws every site without starting the game.', '/work/petals-and-peril.html'],
        ['A contour field drawn one glyph per cell', 'Gaussian wells and an interference pattern, sampled for gradient, drawn as text. The surface you came from.', '/index.html'],
        ['This tunnel', 'Every cell casts a ray into a box: rails, sleepers, tiles, lamps. Pure functions, no images. The train you arrived on.', null]
      ] },
      { kind: 'resources', h: 'Build your own', keys: ['eater', 'nand', 'interp'] },
      { kind: 'refs', slugs: ['jerry-lawson', 'lewis-latimer', 'garrett-morgan'] }
    ]
  },
  {
    id: 'archive', name: 'THE ARCHIVE', title: 'Memory is infrastructure.', foundation: 'I',
    motto: 'Memory is infrastructure.',
    lede: 'An interconnected library. Every entry points to others. Pull any thread and follow it: from a notched bone to the orbital mechanics of a spaceflight, from a railway telegraph to the network you are reading this on.',
    blocks: [
      { kind: 'graph' },
      { kind: 'refs', slugs: 'all' },
      { kind: 'resources', h: 'Go deeper', keys: ['schomburg'] }
    ]
  },
  {
    id: 'renaissance', name: 'THE RENAISSANCE', title: 'Culture is something we create.', foundation: 'I III',
    motto: 'Culture is something we create.',
    lede: 'A salon, not a museum. The Harlem Renaissance did not ask permission to exist; it published, performed and argued itself into history. This station is a living journal for the same impulse, in the Information Age: mathematics next to music, code next to cinema.',
    blocks: [
      { kind: 'text', h: 'Essay: The first data structure', p: [
        'Somewhere near the source of the Nile, around twenty thousand years ago, someone cut grouped notches into a baboon’s fibula. Some scholars read arithmetic in those groups. Others read a lunar calendar. Either way, someone decided that a quantity was worth recording outside their own memory.',
        'That decision is the whole of computing in miniature: take something from the mind, encode it in matter, and let it outlast the moment. Every database is a descendant of that bone. We are not latecomers to information. We were there when it was first written down.'
      ], refs: ['ishango-bone'] },
      { kind: 'text', h: 'Essay: Du Bois drew dashboards before there were screens', p: [
        'In 1900, for the Paris Exposition, W. E. B. Du Bois and his students at Atlanta University produced hand-drawn charts of Black life in America: land owned, literacy, occupations, income. They are spirals and bars in bold colour, designed to be understood at a glance by people who had never met their subjects.',
        'They are data visualisation as argument. A century before the dashboard, they made the case that the numbers could be made to speak, and that the people being counted should be the ones drawing the chart.'
      ], refs: ['du-bois-data'] },
      { kind: 'text', h: 'Essay: The spaceship is a studio', p: [
        'Sun Ra told anyone who would listen that he came from Saturn. Strip away the costume and the claim is precise: the future is a place you design, and art is the vehicle. The Arkestra was a band, a commune and a research programme in sound, decades before anyone called it Afrofuturism.',
        'The lesson for an engineer is direct. Imagination is not decoration on top of technology. It is the specification. Someone has to dream the machine before anyone can build it.'
      ], refs: ['sun-ra', 'afrofuturism'] },
      { kind: 'compose' }
    ]
  },
  {
    id: 'exchange', name: 'THE EXCHANGE', title: 'Ownership. Production. Enterprise.', foundation: 'III',
    motto: 'Ownership. Production. Enterprise.',
    lede: 'Employment is a fair trade. Ownership is a different game. The Exchange studies how things that make money are actually built: products, licences, platforms, companies. These are real exhibits, each a lesson in turning skill into something that lasts.',
    blocks: [
      { kind: 'exhibits', h: 'Exhibits', items: [
        ['Software people paid for, every month', 'Secretariat: trading automation sold by subscription to hundreds of customers. Lesson: a product is a promise renewed every billing cycle. Licensing, distribution and support are engineering too.', '/index.html#secretariat'],
        ['The platform a business runs on', 'ClaimetApp: six years inside one firm’s operations, turning field evidence into insurance documents. Lesson: the deepest moat is understanding someone’s work better than any generic tool can.', '/work/claimetapp.html'],
        ['Infrastructure, not a wrapper', 'Syntara: an environment where AI does real engineering on real repositories. Lesson: own the layer underneath and you are not at the mercy of the layer on top.', '/work/syntara.html'],
        ['A vision made shippable', 'Selah: a founder’s eight-week discipleship journey, turned into an App Store product with a voice agent at its centre. Lesson: a founder’s vision becomes a company when someone can turn it into software.', '/work/selah.html'],
        ['Reusable economic infrastructure', 'Memberships, subscriptions and referral rewards as one on-chain system any product can plug in. Lesson: build the rails once, sell the journeys many times.', '/index.html#web3-membership'],
        ['Your own problem, solved', 'Courier Radar: a positioning model for delivery couriers, built from lived experience of idle time. Lesson: the market you know best is the one you stand in.', '/work/courier-radar.html']
      ] },
      { kind: 'text', h: 'Builders before us', p: [
        'Emmit McHenry co-founded Network Solutions, the company that ran the registration of .com domains as the commercial internet took off. John Henry Thompson invented Lingo, the scripting language behind Macromedia Director and a generation of interactive media. Ownership of infrastructure is not new to us. It is ours to continue.'
      ], refs: ['emmit-mchenry', 'john-henry-thompson'] }
    ]
  },
  {
    id: 'depot', name: 'THE DEPOT', title: 'Artifacts to carry out.', foundation: 'III',
    motto: 'Take something with you.',
    lede: 'The insignia, its fourteen treatments, twelve posters and wallpapers made for your phone. Everything here is generated live from the same identity rules and free to download, wear and share.',
    blocks: [{ kind: 'insignia' }, { kind: 'posters' }, { kind: 'wallpapers' }]
  },
  {
    id: 'arcade', name: 'ARCADE BLACK', title: 'Reality is a medium.', foundation: 'II III',
    motto: 'Reality is a medium.',
    lede: 'Games are simulations with a sense of humour. Every system here is real and playable, or opens onto one that is.',
    blocks: [
      { kind: 'exhibits', h: 'Cabinets', items: [
        ['ASI CONSOLE', 'Five turns. Evaluation, oversight, capacity. A deterministic simulation from the Hall with a decision log you can audit.', '/console.html'],
        ['THE GLYPH LANGUAGE', 'Steamweaver teaches a small symbolic language by making you use it. Transmission 06, below, is written in a cipher of the same family.', null],
        ['PROCEDURAL CITIES', 'Walled cities, villages and estates assembled by code and placed by an atlas that reads the land.', '/work/petals-and-peril.html'],
        ['THE TERMINAL', 'Type `help`. The network is a filesystem, and the transmissions can be decoded from the command line.', null]
      ] },
      { kind: 'refs', slugs: ['jerry-lawson'] }
    ]
  },
  {
    id: 'horizon', name: 'HORIZON', title: 'What comes after dependence?', foundation: 'I II III',
    motto: 'What comes after dependence?',
    lede: 'A speculative station. Not a blueprint: a direction. Most communities live on technology they do not own. What would it take to change that, not for one app, but for the whole foundation a community stands on?',
    blocks: [
      { kind: 'theses', items: [
        ['Sovereignty is a stack.', 'Communications, computing, money, identity, memory and governance are layers. Independence at one layer is borrowed from whoever controls the layer beneath it.'],
        ['Education is the first infrastructure.', 'No system outlasts the people who understand it. Every serious plan for technological independence begins as a curriculum.'],
        ['Intelligent systems should answer to communities.', 'Models trained on a people’s knowledge should serve that people, and be inspectable by them.'],
        ['Independent media is an engineering problem.', 'Distribution, discovery and payment decide whose stories survive. Those are systems, and systems can be built.'],
        ['Economic participation needs rails, not charity.', 'Ownership compounds when the rails for trade, payment and investment are held in common.'],
        ['Build for the long horizon.', 'Infrastructure is what remains after the founders are gone. Design it to be maintained, governed and improved by people not yet born.']
      ] },
      { kind: 'text', h: 'The research', p: [
        'There is a long-horizon engineering programme behind this station. Its details stay below ground. What is shared here is the question, and the conviction that it can be answered.'
      ] }
    ]
  },
  {
    id: 'network', name: 'THE NETWORK', title: 'The next station is yours.', foundation: 'I II III',
    motto: 'The next station is yours.',
    lede: 'This network grows by contribution. There are no members listed here, no chapters and no testimonials, because none have been earned yet. The first ones will be. Pick the path that matches what you make.',
    blocks: [
      { kind: 'paths', items: [
        ['ENGINEERS', 'Send a repository, a tool or a fix. Open source welcome.', 'Engineering contribution'],
        ['HACKERS', 'Share a write-up of an authorised lab, a defence you built or a vulnerability you responsibly disclosed.', 'Code Black write-up'],
        ['RESEARCHERS', 'Propose a question for the Academy, with the reading that led you to it.', 'Research question'],
        ['ARTISTS & DESIGNERS', 'Make a treatment of the insignia or a poster for the Depot.', 'Artifact submission'],
        ['FILMMAKERS & MUSICIANS', 'Score a station. Shoot a transmission. Send a link to the work.', 'Sound or film'],
        ['ENTREPRENEURS', 'Bring a product you own, or a problem you want to own the solution to.', 'Enterprise exhibit'],
        ['INDEPENDENT THINKERS', 'Write an entry for the Archive, with sources.', 'Archive entry']
      ] },
      { kind: 'pass' }
    ]
  }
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
  { n: '01', at: 'central', scheme: 'base64', text: 'THERE IS ANOTHER SIDE TO THIS. KEY E' },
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
