// What happens in each place: who is there, what they say, what you can investigate.
//
// The characters are fictional staff and regulars of the TRIPLE BLACK underground. They are
// not members, and nothing they say claims anyone has joined or anything has happened that
// has not. Venue staff speak only in teasers: no plot, no characters, no world details.
// `npc` ids match the figures placed in js/tb/places.mjs; object ids match the things you
// can click there.

export const PLACES = {
  central: {
    look: 'Central. Five lines meet under one ceiling. A train waits with its doors open, the board overhead flips, and someone is always reading on the bench.',
    people: [
      { npc: 1, name: 'THE CONDUCTOR', hello: 'Ticket? Don’t have one? Nobody does. Get on anyway.', topics: [
        ['What is this place?', 'A network of people who study, build, publish and sell what they make. Every stop is a place where that happens. The board up there shows what came out of it lately.'],
        ['Where should I go first?', 'Line 01 if you want to learn to build. Line 02 if you want to know where it all came from. Line 04 if you came for the art. Or just ride and see.', 'travel'],
        ['Who runs this?', 'People who build things. It grows when someone writes in with something real. There’s no list of members, because nobody gets listed for showing up.']
      ] },
      { npc: 2, name: 'THE READER', hello: 'Shh. Chapter eleven.', topics: [
        ['What are you reading?', 'Something from the Archive. Line 02, second stop. The archivist will lend you anything if you bring it back with a note in the margin.'],
        ['Anything worth seeing down here?', 'The cinema at the Studio. The bookshop at the Renaissance. Nothing’s showing yet, but go stand outside. You’ll see.', 'venues']
      ] }
    ],
    objects: ['signal', 'foundations', 'about', 'now', 'venues', 'depot', 'tx-01', 'calls']
  },
  manifesto: {
    look: 'Every inch of this wall is paper. New posters go up over old ones. Some of the old ones still show through.',
    people: [{ npc: 10, name: 'THE PASTER', hello: 'Mind the glue. It doesn’t come out.', topics: [
      ['What are these?', 'Twelve commitments. Short, so you can check whether we keep them.', 'theses'],
      ['Can I put something up?', 'If it’s good and it’s yours. Write in. Your name goes on it.', 'write'],
      ['Why paper?', 'Paper you can tear down. Nobody tears down anything they agree with.']
    ] }, { npc: 11, name: 'THE STUDENT', hello: 'Which one are you here for?', topics: [['Which commitment matters most?', 'Read the system. Everything else follows from that one.', 'theses'], ['Who wrote these?', 'People who build things. Every line had to survive an argument.', 'about']] }],
    objects: ['theses', 'symbols', 'write', 'foundations', 'about']
  },
  academy: {
    look: 'A chalkboard full of somebody’s working, a calendar thirty squares long, and the smell of old textbooks.',
    people: [{ npc: 20, name: 'THE PROCTOR', hello: 'Day one or day thirty?', topics: [
      ['What is the residency?', 'Thirty days, full time, free. You read a worked solution, type it, rebuild it, solve a new one blank, extend it, then defend it while someone tries to break it.', 'residency'],
      ['What will I build?', 'A real application. Data model, API, interface, tests, deployed. Then you break it yourself and fix it. Day thirty you defend it in public.', 'days'],
      ['What do I read?', 'The free stuff that works. CS50, the Missing Semester, Nand to Tetris, OSTEP. It’s pinned to the wall.', 'curriculum'],
      ['How do I get in?', 'Write in. The first cohort is forming. Bring nothing but time.', 'residency']
    ] }, { npc: 21, name: 'THE NEW ARRIVAL', hello: 'First day. You too?', topics: [['Is it hard?', 'Day eleven is the interpreter. Everybody talks about day eleven.', 'days'], ['What do I need to start?', 'A laptop, a month, and the nerve to be wrong in front of people.', 'residency']] }],
    objects: ['residency', 'method', 'days', 'curriculum', 'groups']
  },
  'code-black': {
    look: 'Green on black. A terminal types to itself. Somebody drew a keyhole and wired it like a circuit.',
    people: [{ npc: 30, name: 'THE OPERATOR', hello: 'You’re not on the list. Good. Neither am I.', topics: [
      ['What happens here?', 'Security and systems. How machines run, how they fail, how you defend them. All of it on things we own or labs built to be broken.', 'practice'],
      ['Show me something.', 'There’s a whole computer on that screen. Eight instructions. Step through it.', 'vm'],
      ['I heard there are messages.', 'Six of them, on six platforms, six encodings. The last letter of each spells a word. The terminal knows what to do with the word.', 'intercepts'],
      ['Where do I practise?', 'OverTheWire. picoCTF. Cryptopals. They were built for you to break.', 'labs']
    ] }, { npc: 31, name: 'THE NIGHT SHIFT', hello: 'Quiet tonight.', topics: [['What’s on your phone?', 'A Bandit level. Twenty-six to go.', 'labs'], ['Ever broken something real?', 'Only with permission. Write-ups or it didn’t happen.', 'practice']] }],
    objects: ['vm', 'intercepts', 'practice', 'labs', 'terminal', 'tx-02']
  },
  hall: {
    look: 'Two stone columns and a screen as wide as the wall. On it, cells live and die by four rules.',
    people: [{ npc: 40, name: 'THE MODERATOR', hello: 'Take a seat. Pick a question.', topics: [
      ['What’s on the screen?', 'Conway’s Game of Life. Four rules, no player. Watch long enough and you’ll see machines.', 'simulation'],
      ['What do people study here?', 'Hard questions. How to tie an AI answer to its evidence. How to prove the software running is the software that was built.', 'questions'],
      ['How do I get standing?', 'By showing what you can do. Time served counts for nothing here.', 'console']
    ] }, { npc: 41, name: 'THE CANDIDATE', hello: 'I’ve been watching that glider for an hour.', topics: [['What are you working on?', 'Whether an answer can carry its own evidence. Ask me in a year.', 'questions'], ['How do the seminars work?', 'One question, one reading, one evening of argument.', 'seminar']] }],
    objects: ['simulation', 'questions', 'console', 'seminar', 'labs']
  },
  workshop: {
    look: 'Two lit windows into rooms full of circuit boards and solder smoke. A pegboard of tools. A bench that’s never clean.',
    people: [{ npc: 50, name: 'THE MACHINIST', hello: 'Don’t touch the iron. It’s hot. It’s always hot.', topics: [
      ['What’s being built?', 'Look in the window. Renderers, generators, interfaces. Everything on this floor was made here, and the journal says how.', 'journal'],
      ['How does the tunnel work?', 'One ray per character, cast into a box. Rails, sleepers, tiles, lamps. About eighty lines. The drawing’s on the wall.', 'tunnel'],
      ['Can I bring something?', 'Bring a build. Show it working or show where it broke. Both count.', 'bring']
    ] }, { npc: 51, name: 'THE APPRENTICE', hello: 'Mind the cable.', topics: [['What are you building?', 'A clock, from parts. It’s right twice a day.', 'bench'], ['Where do I learn this?', 'Ben Eater’s videos and a cheap breadboard. Start there.', 'tools']] }],
    objects: ['journal', 'bench', 'tunnel', 'tools', 'bring', 'tx-04']
  },
  archive: {
    look: 'Shelves to the ceiling. A bound volume marked THE ARCHIVE. Dust hangs in the lamp light and doesn’t fall.',
    people: [{ npc: 60, name: 'THE ARCHIVIST', hello: 'Everything here points to something else. Pull a thread.', topics: [
      ['What’s in here?', 'Twenty-three entries, all documented. A notched bone, a wooden clock, a telegraph that let trains talk, the shape of the Earth for GPS.', 'entries'],
      ['Where should I start?', 'Granville Woods. His telegraph let moving trains talk to stations. You’re standing in his lineage.', 'entries'],
      ['Can I add something?', 'With sources. If they check out, it goes on the shelf with your name.', 'record']
    ] }, { npc: 61, name: 'THE RESEARCHER', hello: 'Three sources or it didn’t happen.', topics: [['What are you looking up?', 'Gladys West. The shape of the Earth, so GPS could work.', 'entries'], ['How do I add something?', 'With sources. The archivist checks every one.', 'record']] }],
    objects: ['entries', 'record', 'tx-03', 'essays']
  },
  renaissance: {
    look: 'A saxophone poster, a magazine cover, and a bookshop with a warm window and a name over the door: AUDREY.',
    people: [{ npc: 70, name: 'THE BUSKER', hello: '(plays four bars, stops) You’re blocking my light.', topics: [
      ['What is this platform?', 'A journal. Essays, music, argument. The Harlem Renaissance printed its own magazines. Same idea, faster presses.', 'essays'],
      ['What’s the bookshop?', 'AUDREY. Go and look in the window. The door’s open.', 'venue:audrey'],
      ['Is there a salon?', 'When enough people write in. Bring something you made.', 'salons']
    ] }, { npc: 71, name: 'THE EDITOR', hello: 'We’re short an essay for the next issue.', topics: [['What gets published?', 'Essays, criticism, music, argument. Things with a point of view.', 'essays'], ['Can I write for you?', 'Send it in. We read everything.', 'salons']] }],
    objects: ['essays', 'salons', 'reading', 'record']
  },
  frequency: {
    look: 'A radio tower against a city sky. A booth with a microphone and a red light. Two speaker stacks humming.',
    people: [{ npc: 80, name: 'THE HOST', hello: 'You’re listening to Black Frequency. Or you will be, when you turn it on.', topics: [
      ['What’s playing?', 'Signal 01. Drums, bass and chords made live in your browser. Never the same twice.', 'broadcast'],
      ['What shows are there?', 'Build Log, Signal, Archive Hour. Each starts when its first voice writes in.', 'programmes'],
      ['Can I send music?', 'Original, yours, with the rights to share it. Tell me what you made it with.', 'send']
    ] }, { npc: 81, name: 'THE SOUND ENGINEER', hello: 'Levels are fine. Nobody’s speaking yet.', topics: [['How does the broadcast work?', 'It’s made in your browser. Drums, bass, chords. No stream, no server.', 'broadcast'], ['Can I host something?', 'Pick a programme and write in.', 'programmes']] }],
    objects: ['broadcast', 'programmes', 'send', 'calls']
  },
  exchange: {
    look: 'A ticker runs real products past a mural of a city. Next door, black glass and a pink sign: AGENCY.',
    people: [{ npc: 90, name: 'THE BROKER', hello: 'Everybody sells their time. Some people sell things.', topics: [
      ['What’s traded here?', 'Ownership. Products real people paid for or ran their business on, and what each one taught.', 'owned'],
      ['What’s the store?', 'AGENCY. Motorsport, streetwear. The first drop is being cut. Go look.', 'venue:agency'],
      ['Who came before?', 'Emmit McHenry ran .com registration. John Henry Thompson wrote Lingo. Infrastructure has always been ours to own.', 'ledger']
    ] }, { npc: 91, name: 'THE FOUNDER', hello: 'Shipping beats planning.', topics: [['Any advice?', 'Sell the thing before you perfect the thing. Then perfect it.', 'owned'], ['What sells down here?', 'Things you can’t get anywhere else. Ask next door.', 'venue:agency']] }],
    objects: ['owned', 'ledger', 'tx-05', 'machines', 'calls']
  },
  guild: {
    look: 'Seven banners hang down the platform. Engineering, medicine, law, science, architecture, business, the arts.',
    people: [{ npc: 100, name: 'THE STEWARD', hello: 'Which banner are you under?', topics: [
      ['What is the Guild?', 'Professionals holding each other to a high standard. Small circles by discipline. Mentorship, study, honest feedback.', 'disciplines'],
      ['What’s the standard?', 'Know your fundamentals cold. Keep a record of your work. Teach one person a year. Tell the truth about what you can do.', 'standard'],
      ['How do I join a circle?', 'Pick your banner and write in. Circles start when they have enough people.', 'disciplines']
    ] }, { npc: 101, name: 'THE FELLOW', hello: 'I’m under the medicine banner.', topics: [['What do the circles do?', 'Case review, board prep, honest feedback. Small groups.', 'disciplines'], ['Why a guild?', 'Because excellence is easier in company.', 'standard']] }],
    objects: ['disciplines', 'standard', 'calls', 'paths']
  },
  network: {
    look: 'A globe drawn in light. A dish turned toward nothing. The whole map of the lines, as tall as you.',
    people: [{ npc: 110, name: 'THE SWITCHBOARD', hello: 'Connecting you. Hold, please.', topics: [
      ['How does this grow?', 'By people bringing real work. Pick a path that fits what you make.', 'paths'],
      ['What came through lately?', 'Builds, posters, essays, challenges. All on the signal.', 'signal'],
      ['What’s still forming?', 'Residencies, labs, circles, salons, game nights. Each starts when enough people write in.', 'calls']
    ] }, { npc: 111, name: 'THE COURIER', hello: 'Got a package for whoever’s next.', topics: [['What’s in it?', 'Open calls. A residency, labs, salons, a jam.', 'calls'], ['Where should I go?', 'Wherever your work lives. The map’s right there.', 'travel']] }],
    objects: ['signal', 'paths', 'calls', 'venues', 'now']
  },
  depot: {
    look: 'The mark in fourteen treatments. A battered case stencilled TRANSMISSION_001. A counter with things to take.',
    people: [{ npc: 120, name: 'THE QUARTERMASTER', hello: 'Free. Take what you’ll actually use.', topics: [
      ['What can I take?', 'The insignia in fourteen treatments, twelve posters, wallpapers for a phone or a desk. All of it drawn live.', 'insignia'],
      ['Posters?', 'Twelve compositions. Each one has a phone layout and a wide one.', 'posters'],
      ['Something nobody else has?', 'The generator. Every seed makes a new one.', 'generator']
    ] }, { npc: 121, name: 'THE COLLECTOR', hello: 'I take one of everything.', topics: [['Which poster?', 'The black on black one. Number ten.', 'posters'], ['Anything for my phone?', 'Lock screens, cut to size.', 'wallpapers']] }],
    objects: ['insignia', 'posters', 'wallpapers', 'generator']
  },
  studio: {
    look: 'An old picture house with LUCID in lights. Next to it a wall of televisions, all static, and WILTED over the door.',
    people: [{ npc: 130, name: 'THE PROJECTIONIST', hello: 'Nothing’s showing yet. Doesn’t stop people standing here.', topics: [
      ['What’s LUCID?', 'Go in and find out. Take a seat near the front.', 'venue:lucid'],
      ['And the televisions?', 'WILTED. Don’t stare too long.', 'venue:wilted'],
      ['What does the Studio make?', 'Films, animation, original worlds. Every venue down here has a title sequence, a poster and a sound, made here.', 'slate']
    ] }, { npc: 131, name: 'THE GRIP', hello: 'Careful. Cables everywhere.', topics: [['What gets made here?', 'Title sequences, posters, sound. One set for every venue.', 'slate'], ['Can I work here?', 'Animators, editors, composers. Write in.', 'slate']] }],
    objects: ['slate', 'venues', 'calls']
  },
  arcade: {
    look: 'Cabinets humming in a row. Between them a dark alcove where a crystal turns light into colour on the floor.',
    people: [{ npc: 140, name: 'THE ATTENDANT', hello: 'Got a coin? Doesn’t matter. They’re all on free play.', topics: [
      ['Which one works?', 'All of them. Line Runner’s the good one.', 'play'],
      ['What’s in the alcove?', 'CRYSTAL. People stand in there for a long time.', 'venue:crystal'],
      ['Who made consoles like these?', 'Jerry Lawson led the team that made game cartridges the standard. Every cabinet here owes him.', 'machines']
    ] }, { npc: 141, name: 'THE REGULAR', hello: 'Beat my score. You won’t.', topics: [['Which game?', 'Line Runner. Don’t hit the walls.', 'play'], ['What’s in the alcove?', 'CRYSTAL. Stand in there a while.', 'venue:crystal']] }],
    objects: ['play', 'machines', 'tx-06']
  },
  district: {
    look: 'Lanterns over a gate hung with petals: PETALS & PERIL. Further down, a brass booth with turning gears: STEAMWEAVER.',
    people: [{ npc: 150, name: 'THE LANTERN KEEPER', hello: 'Keep to the light.', topics: [
      ['What’s through the gate?', 'Petals & Peril. Go and see who’s in there.', 'venue:petals'],
      ['And the booth?', 'Steamweaver. Somebody left the gears running.', 'venue:steamweaver'],
      ['When are game nights?', 'When enough people write in. Then we play, then we take the game apart.', 'nights']
    ] }, { npc: 151, name: 'THE PLAYER', hello: 'Waiting for a team.', topics: [['For what?', 'Game night. It starts when enough of us write in.', 'nights'], ['What’s through the gate?', 'Petals & Peril. Don’t go alone.', 'venue:petals']] }],
    objects: ['nights', 'play']
  },
  horizon: {
    look: 'A red sun behind a black skyline. Someone in a visor stares at it. The line ends here, or doesn’t.',
    people: [{ npc: 160, name: 'THE SURVEYOR', hello: 'You took the uncharted line. Most people don’t.', topics: [
      ['What is Horizon?', 'A long engineering programme. Its details stay below ground. The question is public.', 'question'],
      ['What’s the question?', 'What would it take for a community to own every layer it depends on?', 'question'],
      ['When will we hear more?', 'When there’s something real to show.', 'long']
    ] }, { npc: 161, name: 'THE NIGHT WATCH', hello: 'The sun doesn’t set down here.', topics: [['What do you study?', 'Stacks. Who owns each layer, and what that costs.', 'study'], ['Why ride the uncharted line?', 'Because nobody else does.', 'question']] }],
    objects: ['question', 'study', 'long', 'about']
  },
  // ── venues: staff speak only in teasers ──
  lucid: { look: 'A dark cinema. A projector beam full of dust lands on the screen. The seats are empty.', people: [{ npc: 500, name: 'THE USHER', hello: 'Any seat you like.', topics: [['What’s showing?', 'Not yet. Watch the screen anyway.', 'sequence'], ['What is LUCID?', 'Silver light. Waking. Clarity. That’s all I’m allowed to say.', 'question']] }], objects: ['sequence', 'question', 'venues'] },
  wilted: { look: 'A room of televisions, every one tuned slightly wrong. One chair facing all of them.', people: [], objects: ['sequence', 'question', 'venues'] },
  audrey: { look: 'Shelves to the ceiling. Rain on the window. One lamp lit over one book on the table.', people: [{ npc: 510, name: 'THE BOOKSELLER', hello: 'We’re not open. You can stay.', topics: [['Whose book is that?', 'Ask me again when it’s printed.', 'question'], ['When do you open?', 'When it’s ready. Leave your address and you’ll hear first.', 'question']] }], objects: ['sequence', 'question', 'shelves', 'venues'] },
  crystal: { look: 'A dark room. One crystal on a plinth, throwing colour across the floor. Two people looking up at it.', people: [{ npc: 520, name: 'THE DOCENT', hello: 'Don’t touch the glass.', topics: [['What is it?', 'CRYSTAL. Look into it. Tell me what you see.', 'question']] }], objects: ['sequence', 'question', 'venues'] },
  petals: { look: 'Lanterns over a street of stalls. Petals in the air. Something waiting past the last light.', people: [{ npc: 550, name: 'THE GATEKEEPER', hello: 'Did you come alone?', topics: [['What is this place?', 'Petals & Peril. It’s better with company.', 'question']] }], objects: ['sequence', 'question', 'venues'] },
  steamweaver: { look: 'Brass, steam and turning gears. A board of symbols lights up one at a time.', people: [{ npc: 560, name: 'THE TINKER', hello: 'Read the board. Go on.', topics: [['What are the symbols?', 'A language. You learn it by using it. Can you read it yet?', 'question']] }], objects: ['sequence', 'question', 'venues'] },
  agency: { look: 'Black on black. Neon pink. Yellow stripes cut for speed. Mannequins in jackets nobody can buy yet.', people: [{ npc: 540, name: 'THE CLERK', hello: 'We’re closed. We’re always closed until we’re not.', topics: [['What do you sell?', 'Motorsport. Streetwear. The first drop is being cut.', 'question']] }], objects: ['sequence', 'question', 'venues'] }
};

// The things you can investigate. `view` says how the console shows them.
export const OBJECTS = {
  signal: { title: 'THE SIGNAL', view: 'signal' },
  foundations: { title: 'ORIGIN / MIND / BODY', view: 'foundations' },
  about: { title: 'KNOWLEDGE IS A FORM OF INDEPENDENCE', view: 'notice', body: ['TRIPLE BLACK is a working network of people who study, build, publish and sell what they make.', 'Our currency is knowledge. Our discipline is mastery. Our output is creation.'] },
  now: { title: 'WHAT WE ARE DOING', view: 'now' },
  venues: { title: 'NOW SHOWING IN THE NETWORK', view: 'venues' },
  depot: { title: 'THE SYMBOLS', view: 'go', to: 'depot' },
  theses: { title: 'TWELVE COMMITMENTS', view: 'theses' },
  symbols: { title: 'THE SYMBOL SHEET', view: 'go', to: 'depot' },
  write: { title: 'WRITE ON THE WALL', view: 'mail', body: ['The wall takes submissions: a poster, a line, a commitment you think is missing. If it goes up, your name goes with it.'], subject: 'Manifesto submission' },
  residency: { title: 'THE 30-DAY RESIDENCY', view: 'mail', body: ['One month, full time, free. You learn by a cycle: study, type, assemble, generate, extend, defend.', 'By day 30 you have shipped a real application, tested it, deployed it, and defended it in public.', 'Cohort 01 is forming.'], subject: 'Academy residency' },
  method: { title: 'THE METHOD', view: 'ladder' },
  days: { title: 'DAY BY DAY', view: 'days' },
  curriculum: { title: 'THE READING', view: 'links', keys: ['cs50', 'missing', 'nand', 'ostep', 'interp', 'ocw', 'euler', 'b3b1b'] },
  groups: { title: 'STUDY GROUPS', view: 'calls', keys: ['residency', 'nand-group', 'math-group'] },
  vm: { title: 'THE MACHINE', view: 'vm' },
  intercepts: { title: 'SIX TRANSMISSIONS', view: 'txlist' },
  practice: { title: 'THE PRACTICE', view: 'notice', body: ['Break only what you own or have written permission to test.', 'Report what you find to the people who can fix it.', 'Teach the defence with the attack.'] },
  labs: { title: 'LABS BUILT TO BE BROKEN', view: 'links', keys: ['bandit', 'pico', 'cryptopals', 'owasp', 'lfs', 'eater'] },
  terminal: { title: 'THE TERMINAL', view: 'terminal' },
  simulation: { title: 'FOUR RULES', view: 'notice', body: ['A live cell with two or three neighbours survives. A dead cell with exactly three comes alive. Everything else dies.', 'From that: gliders, oscillators, and machines that compute.'] },
  questions: { title: 'OPEN QUESTIONS', view: 'list', items: [['Evidence', 'How do you tie an AI answer to its evidence?'], ['Reproducible builds', 'How do you prove the software running is the software that was built?'], ['Self-healing systems', 'Where do distributed systems break, and how do they recover on their own?'], ['Public records', 'How should a city’s public records be read when what matters is how they changed?']] },
  console: { title: 'THE FIRST EXPERIMENT', view: 'link', body: ['ASI Console: five turns to balance evaluation, oversight and capacity, with a log that explains every outcome.'], href: '/console.html', cta: 'play ASI Console' },
  seminar: { title: 'SEMINARS', view: 'calls', keys: ['seminar'] },
  journal: { title: 'BUILD JOURNAL', view: 'list', items: [['The tunnel you rode in on', 'Every character casts a ray into a box. No images, no 3D library. About 80 lines.'], ['These stations', 'A ray caster whose pixels are characters: walls, lamps, a wet floor, people walking. Textures cut from the reference boards.'], ['A PS1 renderer in the browser', 'Vertex snapping, affine textures and dithering in WebGL2, replaying a real AI engineering run.', '/syntara.html'], ['Cities generated from code', 'A build kit and an atlas that reads real biomes.', '/work/petals-and-peril.html']] },
  bench: { title: 'ON THE BENCH', view: 'circuit' },
  tunnel: { title: 'THE TUNNEL, ON PAPER', view: 'code', src: `const tWall  = ((sx > 0 ? 1 : -1) - ex) / sx;   // the side wall
const tFloor = sy < 0 ? (FLOOR - ey) / sy : Infinity;
const tCeil  = sy > 0 ? (CEIL - ey) / sy : Infinity;
const d = Math.min(tWall, tFloor, tCeil);       // first surface hit
const wz = z + d;                                // how far down the tunnel`, note: 'Full source: js/tb/subway.mjs. Change the constants, ride a different tunnel.' },
  tools: { title: 'TOOLS', view: 'links', keys: ['eater', 'nand', 'interp'] },
  bring: { title: 'BRING A BUILD', view: 'calls', keys: ['build-night'] },
  entries: { title: 'THE ARCHIVE', view: 'cards' },
  record: { title: 'ADD TO THE RECORD', view: 'mail', body: ['Send an entry with sources. It goes on the shelf with your name once they check out.'], subject: 'Archive entry' },
  essays: { title: 'THE ESSAYS', view: 'essays' },
  salons: { title: 'SALONS', view: 'calls', keys: ['salon'] },
  reading: { title: 'READING LIST', view: 'links', keys: ['schomburg', 'b3b1b', 'ocw'] },
  broadcast: { title: 'ON AIR · SIGNAL 01', view: 'radio' },
  programmes: { title: 'PROGRAMMES', view: 'list', items: [['BUILD LOG', 'People describing what they made this week and what broke.'], ['SIGNAL', 'New music from the network.'], ['ARCHIVE HOUR', 'Readings from the Archive, with sources.']] },
  send: { title: 'SEND A TRACK', view: 'mail', body: ['Original music only, with the rights to share it. Tell us what you made it with.'], subject: 'Black Frequency submission' },
  owned: { title: 'WHAT WE BUILD AND OWN', view: 'list', items: [['Secretariat', 'Trading automation sold by subscription to hundreds of customers.', '/index.html#secretariat'], ['ClaimetApp', 'Six years inside one firm’s operations, turning field evidence into insurance documents.', '/work/claimetapp.html'], ['Syntara', 'An environment where AI does real engineering on real repositories.', '/work/syntara.html'], ['Courier Radar', 'A positioning model for delivery couriers, built from lived idle time.', '/work/courier-radar.html']] },
  ledger: { title: 'BUILDERS BEFORE US', view: 'cards', slugs: ['emmit-mchenry', 'john-henry-thompson', 'roy-clay', 'mark-dean'] },
  disciplines: { title: 'THE DISCIPLINES', view: 'disciplines' },
  standard: { title: 'THE STANDARD', view: 'notice', body: ['Know your field’s fundamentals cold.', 'Keep a record of your work.', 'Teach one person a year.', 'Tell the truth about what you can do.', 'Help the next person in.'] },
  paths: { title: 'PATHS IN', view: 'paths' },
  calls: { title: 'OPEN CALLS', view: 'calls', keys: 'all' },
  insignia: { title: 'THE INSIGNIA · 14 TREATMENTS', view: 'treatments' },
  posters: { title: 'TWELVE POSTERS', view: 'posters' },
  wallpapers: { title: 'WALLPAPERS', view: 'wallpapers' },
  generator: { title: 'THE GENERATOR', view: 'generator' },
  slate: { title: 'ON THE SLATE', view: 'mail', body: ['Every venue in the network has a title sequence, a poster and a sound, made here.', 'Animators, editors, composers and sound designers: the Studio is taking collaborators.'], subject: 'Studio collaboration' },
  play: { title: 'LINE RUNNER', view: 'game' },
  machines: { title: 'THE MACHINES', view: 'cards', slugs: ['jerry-lawson', 'mark-dean', 'john-henry-thompson'] },
  nights: { title: 'GAME NIGHTS', view: 'calls', keys: ['game-night', 'jam'] },
  question: { title: 'THE QUESTION', view: 'question' },
  study: { title: 'WHAT WE STUDY', view: 'list', items: [['Sovereignty is a stack', 'Independence at one layer is borrowed from whoever controls the layer underneath.'], ['Education is the first infrastructure', 'No system outlasts the people who understand it.'], ['Distribution is engineering', 'Discovery and payment decide whose work survives.'], ['Build for the long horizon', 'Infrastructure is what remains after its founders are gone.']] },
  long: { title: 'THE LONG BUILD', view: 'notice', body: ['This programme reports here when there is something real to show.'] },
  sequence: { title: 'TITLE SEQUENCE', view: 'sequence' },
  shelves: { title: 'THE SHELVES', view: 'notice', body: ['Every spine is blank. The titles haven’t been printed yet.'] },
  window: { title: 'THE WINDOW', view: 'notice', body: ['Rain, and the street outside, and nobody on it.'] }
};

// The twelve commitments, shown on the Manifesto wall.
export const THESES = [
  ['Read the system.', 'Open it and read it before you trust it or pay for it.'],
  ['Learn it all the way down.', 'Gates, clocks, memory, compilers, networks. Whoever learns them owns the tool.'],
  ['Start from where we come from.', 'People who counted on bone and computed orbits by hand left a method. We continue it.'],
  ['Take the slow road.', 'A year understanding something beats a lifetime renting it.'],
  ['Own what we build.', 'Wages are fair. Ownership compounds.'],
  ['Make the culture.', 'Books, films, games, music, clothes, software. We publish them ourselves.'],
  ['Defend first.', 'Study how systems fail to protect the people who rely on them.'],
  ['Teach what we learn.', 'A skill that stops with you is lost.'],
  ['Show the work.', 'Builds, sources and mistakes go in public.'],
  ['Finish things.', 'An idea goes in the archive until it has an owner and a date.'],
  ['Hold every discipline.', 'Engineers, doctors, lawyers, architects, artists, founders.'],
  ['Leave it better.', 'Build what the next people can run without us.']
];

export const ESSAYS = [
  ['The first data structure', 'Twenty thousand years ago someone cut grouped notches into a baboon’s fibula near the source of the Nile. Arithmetic or a lunar calendar, either way they decided a quantity was worth keeping outside their head. Every database descends from that bone.', 'ishango-bone'],
  ['Du Bois drew dashboards', 'For the Paris Exposition of 1900, W. E. B. Du Bois and his students hand-drew charts of Black life in America. Bold spirals and bars, made to be read at a glance, drawn by the people being counted.', 'du-bois-data'],
  ['The spaceship is a studio', 'Sun Ra said he came from Saturn. Take the costume off and the claim is precise: the future is somewhere you design. Someone has to imagine the machine before anyone can build it.', 'sun-ra']
];
