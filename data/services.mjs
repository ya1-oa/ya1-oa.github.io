// Service pages: one page per thing people search for and hire for. Each one answers a
// question, shows proof from real work, and ends in the same place: an email with the
// right details already asked for. Rendered by tools/build.mjs to services/<slug>.html.
export const SERVICE_PAGES = [
  {
    slug: 'ai-built-app-to-production',
    name: 'Finish your AI-built app',
    card: 'You built it with Lovable, Replit, Bolt or Claude, and it almost works. I fix it, secure it and ship it.',
    title: 'Vibe code fixer: get your AI-built app to production',
    description: 'You built an app with Lovable, Replit, Bolt or Claude Code and it almost works. A senior engineer who fixes it, secures it and ships it.',
    intro: 'AI tools get you most of an app in a weekend. The last part is where people get stuck: logins that leak, data that vanishes, a build the App Store rejects. That part is my job.',
    gets: ['A plain-English review of what is safe, what is broken and what to leave alone', 'Sign-in, data access and secret keys checked and fixed', 'Tests on the parts that would cost you money if they broke', 'A real deployment, or an App Store submission', 'Code you can keep building on with the same AI tools'],
    proof: [['bluewayve', 'BlueWayve', 'A native iOS app I built with Claude Code and delivered to the client in milestones.'], ['syntara', 'Syntara', 'My own platform for AI coding agents, where a change only counts after its checks pass.']],
    faq: [['Will you rewrite everything?', 'Only if it has to be rewritten. Most AI-built apps have a good idea and a few dangerous parts, and fixing those parts costs less than starting again.'], ['Can you get a Replit or Lovable app into the App Store?', 'Often, yes. A web app usually needs a native shell or a rebuild of its main screens, plus accounts, privacy details and review notes. I look at yours first and tell you which one it is.'], ['Can I keep using AI to build it afterwards?', 'Yes. I use Claude Code every day, and I leave the project set up so that you can too.']],
    ask: ['What does the app do?', 'What did you build it with?', 'What is broken or missing?', 'When do you need it live?']
  },
  {
    slug: 'ai-integration',
    name: 'Add AI to your product',
    card: 'Agents, voice, and photo or document checks that work inside the software you already have.',
    title: 'AI integration services: add AI to the product you already have',
    description: 'AI agents, voice assistants, and photo and document checks built into your existing software, by an engineer who runs them in production.',
    intro: 'A demo is easy. Something your customers can rely on every day is harder. I build AI into existing products and keep it running once real people use it.',
    gets: ['One useful AI feature in your product, before anything bigger', 'Answers tied to your own data, with the source shown', 'A review step wherever a wrong answer would be expensive', 'Costs measured from the first day', 'Alerts and logs, so you find out before your customers do'],
    proof: [['claimetapp', 'ClaimetApp', 'AI that reviews insurance job-site photos and prepares claim documents. I have led it since 2020.'], ['selah', 'Selah', 'A voice assistant inside a mobile app, coming soon to the App Store.']],
    faq: [['Which AI models do you use?', 'Mostly Claude, and others when they fit the job or the budget better. I set things up so that you can switch.'], ['Is our data safe?', 'We agree on what the model may see before I write any code, and I am happy to sign an NDA.'], ['Do you work with existing code?', 'Yes, most of my work is on software that is already running: Django, Next.js, React, Supabase and PostgreSQL.']],
    ask: ['What does your product do?', 'What should the AI do for you?', 'What is it built with?', 'When would you like to start?']
  },
  {
    slug: 'reduce-ai-costs',
    name: 'Cut your AI bill',
    card: 'I took one AI photo audit from about $9 to $1. If your AI feature works but costs too much, start here.',
    title: 'Reduce Claude and OpenAI API costs without losing quality',
    description: 'I cut one production AI photo audit from about $9 to $1. If your AI feature works but costs too much to run, I can find out why.',
    intro: 'Most AI bills are high because the model is shown too much, asked for too much, or called when it was not needed. On one insurance platform, fixing that took a photo audit of about 190 photos from roughly $9 to $1.',
    gets: ['A breakdown of where your AI money goes, per feature', 'A quality check first, so that cheaper never quietly means worse', 'The changes made in your code, biggest saving first', 'Before and after costs, measured on your own data'],
    proof: [['claimetapp', 'ClaimetApp', 'About $9 to $1 for a photo audit of roughly 190 photos.']],
    faq: [['Will I save as much as that?', 'I can’t promise a number before I see your usage. The review tells you what is realistic before you pay for the changes.'], ['Will the answers get worse?', 'That is the first thing I test. If a cheaper version fails on your examples, it does not ship.'], ['Do you need access to our data?', 'Usage logs and a few examples are normally enough to start, and I am happy to sign an NDA.']],
    ask: ['What does the AI feature do?', 'Which model or provider do you use?', 'What does it cost you each month, roughly?', 'What would a good result look like?']
  },
  {
    slug: 'app-developer-los-angeles',
    name: 'Build your app in Los Angeles',
    card: 'iPhone apps and web apps, from the first sketch to the App Store. Based in LA, working anywhere.',
    title: 'App developer in Los Angeles: iPhone and web apps',
    description: 'Los Angeles app developer. Native iPhone apps and web apps, designed, built and shipped to the App Store by one senior engineer.',
    intro: 'You have an app idea and need someone to build it. I design, build and ship it myself, so you talk to the person writing the code.',
    gets: ['A clear first version: what is in, what waits, and why', 'Design, app, database and admin screens from one person', 'Something you can open on your phone at every milestone', 'App Store setup, review and release', 'All code and accounts in your name'],
    proof: [['bluewayve', 'BlueWayve', 'A native iPhone app with real-time chat, notifications and an admin console, delivered in milestones.'], ['selah', 'Selah', 'A mobile app built with its founder, coming soon to the App Store.']],
    faq: [['How much does it cost to make an app?', 'It depends on accounts, payments, chat and how many screens you need. Send me the idea in a few lines and I will tell you what a sensible first version includes and what it would cost.'], ['Do you make Android apps?', 'Yes, with React Native when you need both. If you only need iPhone, a native app is usually the better choice.'], ['Do I need to be in Los Angeles?', 'No. I am based here, and I work with people anywhere.']],
    ask: ['What should the app do?', 'Who will use it?', 'iPhone, Android, web, or not sure?', 'When would you like to launch?']
  },
  {
    slug: 'mvp-development',
    name: 'Launch your first version',
    card: 'The smallest version of your product that real people can use, built to grow instead of being thrown away.',
    title: 'MVP development for startups and founders',
    description: 'MVP development by one senior engineer: the smallest version of your product that real people can use, on a foundation that can grow.',
    intro: 'A first version has one job: to find out whether people want this. I help you cut it down to what matters, then build it properly so that success does not mean starting over.',
    gets: ['A one-page plan of the first version', 'Working software at every milestone', 'Sign-in, payments and an admin view when you need them', 'Simple numbers showing what people actually do', 'A handover that another developer can follow'],
    proof: [['taskscribe', 'TaskScribe', 'Voice notes turned into client task lists.'], ['courier-radar', 'Courier Radar', 'A live decision app that I use on my own shifts.']],
    faq: [['I am not technical. Is that a problem?', 'No. You bring the problem and the people who have it, and I explain every choice in plain English.'], ['Will I own the code?', 'Yes. The code and the accounts are yours.'], ['What if the idea changes halfway?', 'It usually does. Milestones are short, so changing direction does not waste the budget.']],
    ask: ['What problem does it solve?', 'Who has that problem?', 'What have you got so far?', 'When would you like to launch?']
  }
];
export const STEPS = [
  ['Tell me about it', 'Answer four short questions by email. A few lines is enough.'],
  ['Get a straight answer', 'I tell you what I would build first, what it would cost, and whether you need me at all.'],
  ['See it working', 'I build in short milestones. Every one ends with something you can open and use.']
];
