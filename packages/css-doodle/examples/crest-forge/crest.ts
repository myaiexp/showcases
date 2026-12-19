// Crest forge: a name becomes css-doodle code; every heraldic choice is a seeded @p inside it
export const TINCTURES = [
  { id: 'or', name: 'Or', hex: '#e2b53e', metal: true },
  { id: 'argent', name: 'Argent', hex: '#f1ecda', metal: true },
  { id: 'gules', name: 'Gules', hex: '#b3262d', metal: false },
  { id: 'azure', name: 'Azure', hex: '#254f9f', metal: false },
  { id: 'vert', name: 'Vert', hex: '#1f6e3e', metal: false },
  { id: 'purpure', name: 'Purpure', hex: '#6d3481', metal: false },
  { id: 'sable', name: 'Sable', hex: '#25222a', metal: false },
] as const;

export const INK = '#17121a';
export const MAX_NAME = 22;
export const DEFAULT_NAME = 'Hartwell';

/** Letters, digits, spaces, hyphens and apostrophes (as U+2019, since css-doodle reads ' as a quote) only, so the name is safe inside css-doodle code. */
export function cleanName(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/['\u2018\u2019]/g, '\u2019')
    .replace(/[^\p{L}\p{N} \u2019\-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME)
    .trim();
}

/** The seed a name gives the doodle: the same name in any case or spacing is the same crest. */
export function seedOf(raw: string, variant = 0): string {
  const name = cleanName(raw).toLocaleLowerCase().replace(/\u2019/g, '') || DEFAULT_NAME.toLowerCase();
  return variant ? `${name} no ${variant + 1}` : name;
}

/** Ribbon type size from how many characters it has to carry. */
export function mottoSize(name: string): number {
  return Math.max(0.082, Math.min(0.2, 1.46 / (Math.max(name.length, 1) * 0.74)));
}

/** A css-doodle `@match` that turns a tincture index variable into its colour. */
export const tincture = (v: string): string =>
  `@match(${TINCTURES.slice(0, -1)
    .map((t, i) => `${v} == ${i}, ${t.hex}`)
    .join(', ')}, ${TINCTURES[TINCTURES.length - 1]!.hex})`;

const SHIELD = 'shape#sh { path: M 6 4 H 94 V 52 C 94 80 72 97 50 108 C 28 97 6 80 6 52 Z }';
const rect = (x0: number, y0: number, x1: number, y1: number): string =>
  `polygon { points: ${x0} ${y0}, ${x1} ${y0}, ${x1} ${y1}, ${x0} ${y1} }`;
const tri = (...p: number[]): string => `polygon { points: ${p.join(' ').replace(/(\S+ \S+) /g, '$1, ')} }`;

/** Per pale, per fess, per bend, per chevron, quarterly, per saltire: the two halves of the field (y up). */
export const DIVISIONS: { name: string; a: string; b: string }[] = [
  { name: 'per pale', a: rect(-2, -2, 0, 2), b: rect(0, -2, 2, 2) },
  { name: 'per fess', a: rect(-2, 0.08, 2, 2), b: rect(-2, -2, 2, 0.08) },
  { name: 'per bend', a: tri(-2, 2, 2, 2, 2, -2), b: tri(-2, 2, 2, -2, -2, -2) },
  { name: 'per bend sinister', a: tri(2, 2, -2, 2, -2, -2), b: tri(2, 2, -2, -2, 2, -2) },
  {
    name: 'per chevron',
    a: 'polygon { points: -2 2, 2 2, 2 -1.5, 0 .5, -2 -1.5 }',
    b: 'polygon { points: -2 -1.5, 0 .5, 2 -1.5, 2 -2, -2 -2 }',
  },
  {
    name: 'quarterly',
    a: `union { ${rect(-2, 0.05, 0, 2)} ${rect(0, -2, 2, 0.05)} }`,
    b: `union { ${rect(0, 0.05, 2, 2)} ${rect(-2, -2, 0, 0.05)} }`,
  },
  {
    name: 'per saltire',
    a: `union { ${tri(0, 0.05, -2, 2, 2, 2)} ${tri(0, 0.05, -2, -2, 2, -2)} }`,
    b: `union { ${tri(0, 0.05, -2, 2, -2, -2)} ${tri(0, 0.05, 2, 2, 2, -2)} }`,
  },
];

/** Charge bodies, drawn around the origin in a -1..1 box, moved and scaled by `at`. */
export const CHARGES: { name: string; body: (at: string) => string }[] = [
  { name: 'mullet', body: (at) => `shape { star; rotate: 0; ${at} }` },
  { name: 'crescent', body: (at) => `subtract { circle; circle { scale: .8; move: .36 .06 } rotate: 28; ${at} }` },
  { name: 'heart', body: (at) => `shape { heart; ${at} }` },
  {
    name: 'tower',
    body: (at) =>
      `subtract { union { ${rect(-0.52, -0.9, 0.52, 0.5)} ${rect(-0.62, 0.42, 0.62, 0.68)} ` +
      `${rect(-0.62, 0.68, -0.38, 0.95)} ${rect(-0.12, 0.68, 0.12, 0.95)} ${rect(0.38, 0.68, 0.62, 0.95)} } ` +
      `union { ${rect(-0.2, -0.9, 0.2, -0.25)} circle { scale: .2; move: 0 -.25 } ` +
      `${rect(-0.05, 0.02, 0.05, 0.28)} } ${at} }`,
  },
  {
    name: 'key',
    body: (at) =>
      `subtract { union { circle { scale: .36; move: 0 .56 } ${rect(-0.1, -0.92, 0.1, 0.3)} ` +
      `${rect(0.1, -0.92, 0.38, -0.72)} ${rect(0.1, -0.56, 0.32, -0.38)} } ` +
      `circle { scale: .15; move: 0 .56 } ${at} }`,
  },
  { name: 'lozenge', body: (at) => `polygon { points: 0 .95, .6 0, 0 -.95, -.6 0; ${at} }` },
];

/** Where one, two or three charges sit on the shield, and how large each is (y up). */
export const PLACES: { x: number; y: number; s: number }[][] = [
  [{ x: 0, y: 0.1, s: 0.5 }],
  [
    { x: -0.42, y: 0.22, s: 0.34 },
    { x: 0.42, y: 0.22, s: 0.34 },
  ],
  [
    { x: -0.42, y: 0.36, s: 0.3 },
    { x: 0.42, y: 0.36, s: 0.3 },
    { x: 0, y: -0.3, s: 0.3 },
  ],
];

export const MOTTOS = ['Per ardua', 'Fortis et liber', 'Sine metu', 'Nil sine labore', 'Lux in tenebris', 'Semper fidelis', 'Virtute et labore', 'Spes mea'];

const chargeShape = (type: number, count: number): string =>
  `union { ${PLACES[count - 1]!.map((p) => CHARGES[type]!.body(`scale: ${p.s}; move: ${p.x} ${p.y}`)).join(' ')} }`;

/** One whole doodle: the name is the seed, the picks below are the crest. */
export function crestCode(name: string, variant = 0, detail = 1): string {
  const text = cleanName(name) || DEFAULT_NAME;
  const size = mottoSize(text);
  const field = DIVISIONS.map(
    (d, k) => `
    @match(div == ${k}) {
      defs {
        clipPath#ca { path { d: @shape(${d.a}) } }
        clipPath#cb { path { d: @shape(${d.b}) } }
      }
      path { d: @shape(intersect { ${SHIELD} #sh { } ${d.b} }); fill: ${tincture('ib')}; stroke: ${INK}; stroke-width: .014 }
    }`,
  ).join('');
  const charges = CHARGES.flatMap((_, t) =>
    [1, 2, 3].map(
      (c) => `
    @match(ct == ${t} && cn == ${c}) {
      defs { path#chg { d: @shape(${chargeShape(t, c)}) } }
      use { href: #chg; fill: ${tincture('ib')}; clip-path: url(#ca) }
      use { href: #chg; fill: ${tincture('ia')}; clip-path: url(#cb) }
      use { href: #chg; fill: none; stroke: ${INK}; stroke-width: .016; stroke-linejoin: round }
    }`,
    ),
  ).join('');
  const leafCount = detail ? 16 : 12;
  const step = 124 / leafCount;
  const phi = `(18 + n * ${step.toFixed(2)})`;
  const rad = `(1.17 + (n % 2) * .06)`;
  const leaves = (side: number): string => `
    g {
      transform: scale(${side} 1);
      path { d: M 0.2 1.19 A 1.2 1.2 0 0 0 1.2 0.02 A 1.2 1.2 0 0 0 .72 -.97; fill: none; stroke: #9b7424; stroke-width: .02 }
      path*${leafCount} {
        --j: @r(-8, 8);
        --k: @r(.86, 1.14);
        d: @shape(leaf .55);
        transform: translate($(${rad} * sin(${phi} * 3.14159 / 180)) $(.02 + ${rad} * cos(${phi} * 3.14159 / 180))) rotate($(90 - ${phi} + (n % 2 * 2 - 1) * 24 + j)) scale($(.075 * k) $(.17 * k));
        fill: hsl(@r(36, 46), @r(52, 66)%, @r(42, 58)%);
        stroke: ${INK};
        stroke-width: .09;
      }
    }`;
  const motto = `@p(${MOTTOS.join(', ')})`;
  return `
    @seed: ${seedOf(name, variant)};
    @grid: 1 / 100%;
    background: @svg(
      viewBox: -1.5 -1.32 3 3.2;
      --div: @p(${DIVISIONS.map((_, i) => i).join(', ')});
      --ia: @p(0, 1, 2, 2, 3, 3, 4, 5, 6);
      --ib: @match(ia < 2, @p(2, 3, 4, 5, 6), @p(0, 1));
      --ct: @p(${CHARGES.map((_, i) => i).join(', ')});
      --cn: @p(1, 1, 2, 3, 3);
      --ribbon: @p(2, 3, 4, 5);
      --motto: ${motto};
      ${leaves(1)}
      ${leaves(-1)}
      path { d: @shape(${SHIELD} #sh { scale: 1.055 }); fill: linearGradient { gradientTransform: rotate(60); stop { offset: 0; stop-color: #f0cf72 } stop { offset: .5; stop-color: #b98b2a } stop { offset: 1; stop-color: #e3bd5c } }; stroke: ${INK}; stroke-width: .024 }
      path { d: @shape(${SHIELD} #sh { }); fill: ${tincture('ia')}; stroke: ${INK}; stroke-width: .014 }
      ${field}
      ${charges}
      path { d: @shape(${SHIELD} #sh { scale: .94 }); fill: none; stroke: ${INK}; stroke-opacity: .35; stroke-width: .008 }
      path { d: @shape(${SHIELD} #sh { }); fill: linearGradient { gradientTransform: rotate(60); stop { offset: 0; stop-color: #fff; stop-opacity: .16 } stop { offset: .45; stop-color: #fff; stop-opacity: 0 } stop { offset: 1; stop-color: #000; stop-opacity: .22 } } }
      path { d: M -1.2 1.04 Q 0 1.2 1.2 1.04 L 1.1 1.22 L 1.2 1.42 Q 0 1.58 -1.2 1.42 L -1.1 1.22 Z; fill: ${tincture('ribbon')}; stroke: ${INK}; stroke-width: .016 }
      path { d: M -1.04 1.09 Q 0 1.24 1.04 1.09 M -1.04 1.37 Q 0 1.52 1.04 1.37; fill: none; stroke: #e2b53e; stroke-width: .008 }
      text {
        font-family: Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Times New Roman', serif;
        font-size: ${size.toFixed(3)};
        font-weight: 700;
        letter-spacing: .035;
        fill: #f6e9bf;
        text-anchor: middle;
        textPath {
          startOffset: 50%;
          href: path { d: M -.92 1.34 Q 0 1.45 .92 1.34; fill: none }
          content: ${text};
        }
      }
      text {
        x: 0;
        y: 1.7;
        font-family: Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Times New Roman', serif;
        font-size: .085;
        font-style: italic;
        letter-spacing: .05;
        fill: #d9b45a;
        text-anchor: middle;
        content: $motto;
      }
    );
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
  `;
}
