// Landscapes drawn in SVG from a seed: sky, sun, ridges, water
const SVG_NS = 'http://www.w3.org/2000/svg';

/** A small seeded random generator (mulberry32), so one seed always draws one picture. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sky top, sky horizon, sun, then ridges from far to near. */
const PALETTES: readonly (readonly string[])[] = [
  ['#2b3a67', '#f6a56b', '#ffe9b0', '#5b5f97', '#3e4377', '#2a2d57'],
  ['#7fb7d9', '#f4e3c3', '#fff6d8', '#8fb09a', '#5f8e78', '#3b6b5b'],
  ['#1d2a44', '#d46a6a', '#ffd7a0', '#4a4a76', '#34345c', '#1f2140'],
  ['#9fc6e8', '#eaf2f4', '#ffffff', '#a9bccf', '#7a95b1', '#52708f'],
  ['#3a2f5b', '#f08a7e', '#ffd9b8', '#6a4c7f', '#4c3667', '#2f2150'],
  ['#5a9bb8', '#f9d9a0', '#fff1c4', '#6fa58a', '#4a8466', '#2f604a'],
];

function ridge(rand: () => number, base: number, amp: number, fill: string): string {
  const steps = 7;
  const phase = rand() * Math.PI * 2;
  const wob = 0.8 + rand() * 1.4;
  let d = `M0 180 L0 ${base}`;
  for (let i = 1; i <= steps; i++) {
    const x = (320 / steps) * i;
    const y = base - amp * (0.5 + 0.5 * Math.sin(phase + (i / steps) * Math.PI * 2 * wob)) * (0.6 + rand() * 0.6);
    d += ` S ${x - 20} ${y + 6} ${x} ${y}`;
  }
  return `<path d="${d} L320 180 Z" fill="${fill}"/>`;
}

/** The SVG markup of a landscape: 320x180, to be sliced into whatever box holds it. */
export function landscapeSvg(seed: number): string {
  const rand = rng(seed * 7919 + 13);
  const p = PALETTES[seed % PALETTES.length]!;
  const sunX = 50 + rand() * 220;
  const sunY = 56 + rand() * 30;
  const water = rand() > 0.45;
  const gid = `se-sky-${seed}`;
  const ridges = [p[3]!, p[4]!, p[5]!].map((c, i) => ridge(rand, 112 + i * 16, 34 - i * 7, c)).join('');
  const lake = water
    ? `<rect y="150" width="320" height="30" fill="${p[1]}" opacity=".5"/><rect x="${sunX - 22}" y="152" width="44" height="3" rx="1.5" fill="${p[2]}" opacity=".7"/><rect x="${sunX - 12}" y="160" width="24" height="3" rx="1.5" fill="${p[2]}" opacity=".5"/>`
    : '';
  return `<svg xmlns="${SVG_NS}" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient></defs><rect width="320" height="180" fill="url(#${gid})"/><circle cx="${sunX}" cy="${sunY}" r="30" fill="${p[2]}" opacity=".35"/><circle cx="${sunX}" cy="${sunY}" r="16" fill="${p[2]}"/>${ridges}${lake}</svg>`;
}
