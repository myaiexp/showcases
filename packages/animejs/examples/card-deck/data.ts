// The eight star-chart cards: made-up constellations from a seeded walk
export interface CardDef {
  name: string;
  latin: string;
  season: string;
  hue: number;
  seed: number;
  stars: number;
  peak: string;
  span: string;
  seen: string;
}

export const CARDS: CardDef[] = [
  { name: 'The Lantern Moth', latin: 'Noctua Lucerna', season: 'Autumn', hue: 38, seed: 11, stars: 8, peak: 'mag 0.4', span: '14°', seen: 'Oct to Dec' },
  { name: 'Ardent Heron', latin: 'Ardea Ignis', season: 'Summer', hue: 12, seed: 27, stars: 9, peak: 'mag 1.1', span: '22°', seen: 'Jun to Aug' },
  { name: 'Salt Fox', latin: 'Vulpes Salis', season: 'Winter', hue: 196, seed: 42, stars: 7, peak: 'mag 0.9', span: '17°', seen: 'Dec to Feb' },
  { name: 'Quill of Orsa', latin: 'Penna Orsae', season: 'Spring', hue: 150, seed: 63, stars: 8, peak: 'mag 1.6', span: '11°', seen: 'Mar to May' },
  { name: 'The Tidewarden', latin: 'Custos Aestus', season: 'Summer', hue: 224, seed: 78, stars: 9, peak: 'mag 0.2', span: '26°', seen: 'Jul to Sep' },
  { name: 'Hollow Crown', latin: 'Corona Vacua', season: 'Winter', hue: 286, seed: 95, stars: 7, peak: 'mag 1.3', span: '19°', seen: 'Jan to Mar' },
  { name: 'Vesper Loom', latin: 'Textrix Vesperis', season: 'Autumn', hue: 332, seed: 114, stars: 8, peak: 'mag 0.7', span: '15°', seen: 'Sep to Nov' },
  { name: 'The Weathercock', latin: 'Gallus Ventosus', season: 'Spring', hue: 84, seed: 131, stars: 9, peak: 'mag 1.0', span: '21°', seen: 'Apr to Jun' },
];

const TAU = Math.PI * 2;
const GREEK = ['α', 'β', 'γ'];

// A small deterministic generator so every card draws the same chart each time
const seeded = (seed: number): (() => number) => {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const f = (n: number): string => n.toFixed(1);

// The chart as SVG markup: coordinate rings, nebula, dust, the constellation's lines and stars
export const chartSvg = (def: CardDef): string => {
  const rnd = seeded(def.seed);
  const h = def.hue;
  const pts: { x: number; y: number; r: number }[] = [];
  let x = 62 + rnd() * 76;
  let y = 52 + rnd() * 96;
  let angle = rnd() * TAU;
  for (let i = 0; i < def.stars; i++) {
    pts.push({ x, y, r: 1.7 + rnd() * rnd() * 3.6 });
    angle += (rnd() - 0.5) * 2.3;
    const len = 25 + rnd() * 22;
    x = Math.min(166, Math.max(34, x + Math.cos(angle) * len));
    y = Math.min(160, Math.max(40, y + Math.sin(angle) * len));
  }
  const edges: [number, number][] = pts.slice(1).map((_, i) => [i, i + 1]);
  for (let k = 0; k < 2; k++) {
    const a = 2 + Math.floor(rnd() * (def.stars - 3));
    edges.push([a, Math.floor(rnd() * (a - 1))]);
  }
  const dust = Array.from({ length: 46 }, () => {
    const dx = rnd() * 200;
    const dy = rnd() * 200;
    return `<circle cx="${f(dx)}" cy="${f(dy)}" r="${f(0.3 + rnd() * 0.7)}" fill="#fff" opacity="${f(0.2 + rnd() * 0.5)}"/>`;
  }).join('');
  const ids = `g${def.seed}`;
  const lines = edges
    .map(([a, b]) => `<path class="ln" d="M${f(pts[a]!.x)} ${f(pts[a]!.y)}L${f(pts[b]!.x)} ${f(pts[b]!.y)}"/>`)
    .join('');
  const stars = pts
    .map(
      p =>
        `<circle class="halo" data-r="${f(p.r * 3.2)}" cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r * 3.2)}" fill="url(#${ids}s)"/>` +
        `<circle class="core" cx="${f(p.x)}" cy="${f(p.y)}" r="${f(p.r)}"/>`,
    )
    .join('');
  const brightest = [...pts].sort((a, b) => b.r - a.r).slice(0, 3);
  const labels = brightest
    .map((p, i) => `<text class="greek" x="${f(p.x + p.r + 3)}" y="${f(p.y - p.r - 2)}">${GREEK[i]}</text>`)
    .join('');
  return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
<radialGradient id="${ids}s"><stop offset="0" stop-color="hsl(${h} 100% 88%)" stop-opacity=".55"/><stop offset="1" stop-color="hsl(${h} 100% 80%)" stop-opacity="0"/></radialGradient>
<radialGradient id="${ids}n1"><stop offset="0" stop-color="hsl(${h} 80% 55%)" stop-opacity=".38"/><stop offset="1" stop-color="hsl(${h} 80% 55%)" stop-opacity="0"/></radialGradient>
<radialGradient id="${ids}n2"><stop offset="0" stop-color="hsl(${h + 60} 80% 60%)" stop-opacity=".26"/><stop offset="1" stop-color="hsl(${h + 60} 80% 60%)" stop-opacity="0"/></radialGradient>
</defs>
<circle cx="${f(60 + rnd() * 40)}" cy="${f(70 + rnd() * 50)}" r="92" fill="url(#${ids}n1)"/>
<circle cx="${f(110 + rnd() * 50)}" cy="${f(90 + rnd() * 70)}" r="78" fill="url(#${ids}n2)"/>
<g class="grid"><circle cx="100" cy="100" r="42"/><circle cx="100" cy="100" r="72"/><circle cx="100" cy="100" r="98"/><path d="M100 2V198M2 100H198M31 31L169 169M169 31L31 169"/><path class="ecl" d="M0 150Q100 60 200 130"/></g>
${dust}
<g class="lines">${lines}</g>
<g class="stars">${stars}</g>
${labels}
</svg>`;
};
