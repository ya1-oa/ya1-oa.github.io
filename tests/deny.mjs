// Privacy tripwire. Private planning material (names of people and companies, aliases,
// unreleased canon, internal project names) must never reach the public site.
//
// The terms themselves are private, so this file stores only truncated SHA-256 hashes of
// lowercased 1–3 word phrases. `findPrivate(text)` hashes every word n-gram of the text and
// reports matches. To add a term:
//   node -e 'console.log(require("crypto").createHash("sha256").update("the phrase").digest("hex").slice(0,16))'
// This is a tripwire, not a complete filter: review new copy by hand as well.

import { createHash } from 'node:crypto';

const HASHES = new Set([
  '6bbbb44011c6b619', 'b852d36a3c2c26d1', 'fd472c8ab885a0ac', 'f208248e5969ffdb', 'd1fad5ff7ab5ba44',
  '3165ff48c8545d83', '9b71bd757985e7ef', 'd83fae7c205203cf', '4996985fe5f1692b', 'ed25d4b10182e8cf',
  'ea92a6127bf34763', '2c7e3545304ff0a0', '3c38aafb0579dafe', '81c4786fc52e26df', '52af9a5514e2ad22',
  '53350e5acd3d6f81', '35d29cffa73d6ab4', '60c6112c688e9a90', 'c6f7671769f3de87', 'ebd1064fcc346e53',
  '732e6f3a9046e465', '68749b0b7c2d0fac', 'e72b281da341f511', '40e9ebcdde2c3528', '78675cc176081372',
  'ec27fc4a6f37992f', '12385909ab5cc3e3', '14a99dfbf0d71aff', '4044b5d102ebaffd', '948278737ada1997', '6629277c73b64eb7', '56f09d7fa9eb77b9', '7d29d73105d636d0', '7d6bdc08849d8019', 'c345ab798ed1adbe',
  'e2d2ce99d1c1d137', 'f0d111b4ce5e91b6', 'b58d749964c98785', 'cc5ba77f3680d84a', 'e2e513f1ef035959', '4656a8efd9b56f94', 'cea2193476bb84c7'
]);

// Shapes of private data that are safe to name: rates, salary bands and price quotes.
export const PATTERNS = [
  /\$\s?\d{2,3}\s?K\b/i,                 // salary-style figures such as "$120K"
  /\$\s?\d+(\.\d+)?\s?\/\s?(hr|hour|mo|month)\b/i,
  /\$\s?\d[\d,]*\s?[–-]\s?\$?\d[\d,]*\s?K?\b/   // price ranges
];

const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 16);

// Titles of the creative universes. They stay private on Meridian (the portfolio) but are
// published by name, as teasers, inside TRIPLE BLACK. Only titles are released: everything
// else about those works stays on the list above.
const UNDERGROUND_PUBLIC = new Set(['948278737ada1997', '56f09d7fa9eb77b9', '6629277c73b64eb7']);

export function findPrivate(text, { underground = false } = {}) {
  const words = String(text).toLowerCase().replace(/<[^>]+>/g, ' ').match(/[a-z0-9]+/g) ?? [];
  const hits = [];
  for (let i = 0; i < words.length; i++) {
    for (let n = 1; n <= 3 && i + n <= words.length; n++) {
      const phrase = words.slice(i, i + n).join(' ');
      const h = hash(phrase);
      if (HASHES.has(h) && !(underground && UNDERGROUND_PUBLIC.has(h))) hits.push(`hash:${h} near word ${i}`);
    }
  }
  for (const re of PATTERNS) if (re.test(text)) hits.push(`pattern:${re}`);
  return hits;
}
