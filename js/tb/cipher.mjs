// The six encodings used by the intercepted transmissions. `encode` runs at build time,
// `decode` in the browser and returns every intermediate state, so decoding can be shown
// one character at a time. Pure, and round-trip tested.

const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '/': '-..-.' };
const UNMORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const shift = (s, n) => s.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + n + 26) % 26 + 65));
const b64e = s => typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'latin1').toString('base64');
const b64d = s => typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('latin1');

export function encode(scheme, text) {
  switch (scheme) {
    case 'base64': return b64e(text);
    case 'binary': return [...text].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
    case 'hex': return [...text].map(c => c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).join(' ');
    case 'rot13': return shift(text, 13);
    case 'caesar7': return shift(text, 7);
    case 'morse': return text.split(' ').map(w => [...w].map(c => MORSE[c] ?? '').join(' ')).join(' / ');
    default: throw new Error(`unknown scheme ${scheme}`);
  }
}

/** Every intermediate state of the decoding, ending with the plaintext. */
export function decode(scheme, cipher) {
  let units, fn;
  switch (scheme) {
    case 'base64': { const plain = b64d(cipher); return [...plain].map((_, i) => plain.slice(0, i + 1)); }
    case 'binary': units = cipher.split(' '); fn = u => String.fromCharCode(parseInt(u, 2)); break;
    case 'hex': units = cipher.split(' '); fn = u => String.fromCharCode(parseInt(u, 16)); break;
    case 'rot13': units = [...cipher]; fn = c => shift(c, 13); break;
    case 'caesar7': units = [...cipher]; fn = c => shift(c, -7); break;
    case 'morse': units = cipher.split(' '); fn = u => u === '/' ? ' ' : (UNMORSE[u] ?? '?'); break;
    default: throw new Error(`unknown scheme ${scheme}`);
  }
  const out = []; let acc = '';
  for (const u of units) { acc += fn(u); out.push(acc); }
  return out;
}
