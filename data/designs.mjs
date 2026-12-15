// Web designs: the sites and web experiences, one section each, screenshots only.
// Shots live in images/work/<src>.webp. `phone: true` shots sit side by side.
// Universe titles stay inside /3blak/ (tests/deny.mjs): keep them out of this file.
export const DESIGNS = [
  {
    id: 'tripleblack',
    name: 'TRIPLE BLACK',
    kind: 'Interactive web experience · 2026',
    line: 'An underground transit network you walk through in the browser: a 3D ASCII engine, flat station pages, and a train between them.',
    href: '/3blak/',
    label: 'ya1-oa.github.io/3blak',
    shots: [
      { src: 'web/tripleblack/central-3d', alt: 'A station platform rendered in amber 3D ASCII, a mural on the wall and lamps overhead', caption: 'Central, in the 3D engine.' },
      { src: 'web/tripleblack/central', alt: 'The TRIPLE BLACK hub: a dense ASCII station scene with five line badges and hotspots', caption: 'The hub station, flat.' },
      { src: 'web/tripleblack/academy', alt: 'The Academy station: laurel emblem and portrait murals in green ASCII, with hotspots', caption: 'A station page.' },
      { src: 'web/tripleblack/academy-phone', alt: 'The Academy station on a phone', caption: 'On a phone.', phone: true }
    ]
  },
  {
    id: 'meridian',
    name: 'Meridian',
    kind: 'Portfolio · 2026',
    line: 'This site: a computational, artistic interface that stays readable for everyone.',
    href: '/index.html',
    label: 'ya1-oa.github.io',
    shots: [
      { src: 'web/meridian/home', alt: 'Portfolio home: a large serif headline over a moving contour field', caption: 'Home.' },
      { src: 'web/meridian/case', alt: 'A case study page with a metrics strip and a product screenshot', caption: 'A case study.' },
      { src: 'web/meridian/home-phone', alt: 'Portfolio home on a phone', caption: 'On a phone.', phone: true }
    ]
  },
  {
    id: 'selah',
    name: 'Selah',
    kind: 'Product site · App Store launch',
    line: 'The public site for a faith app’s launch: calm, warm, and built to be read slowly.',
    href: 'https://theselahbibleapp.com/',
    label: 'theselahbibleapp.com',
    shots: [
      { src: 'selah/landing', alt: 'Selah landing page with the app mark and the headline “A quiet place to grow in faith.”', caption: 'Landing.' },
      { src: 'selah/trust', alt: 'The “Built with care” section: three commitments on privacy, a crisis path and clean account deletion', caption: 'Built with care.' },
      { src: 'selah/program', alt: 'The program section listing six parts of the daily rhythm', caption: 'The daily rhythm.', phone: true },
      { src: 'selah/phone', alt: 'Selah landing page on a phone', caption: 'On a phone.', phone: true }
    ]
  },
  {
    id: 'la-natureal',
    name: 'La Natureal',
    kind: 'Storefront · headless commerce',
    line: 'A botanical perfume and candle brand: a storefront that looks like the brand and sells.',
    shots: [
      { src: 'commerce/la-natureal', alt: 'La Natureal storefront: “Small rituals, beautifully alive.” beside a rose arch', caption: 'Storefront.' }
    ]
  }
];
