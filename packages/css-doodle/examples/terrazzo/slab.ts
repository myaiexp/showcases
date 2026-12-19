// Pure logic for Terrazzo: stone mixes, binders, chip counts by area, doodle code for each layer, the pour timing
export interface Mix {
  id: string;
  name: string;
  /** The binder this mix is poured in until a binder chip says otherwise. */
  binder: string;
  /** Stone colours; a colour listed twice is picked twice as often. */
  stones: readonly string[];
  /** Chips carry a pale vein across them. */
  veined: boolean;
  /** Brass divider strips and a ring are set into the slab. */
  brass: boolean;
}

export interface Binder {
  id: string;
  name: string;
  hex: string;
}

export const MIXES: readonly Mix[] = [
  {
    id: 'venetian',
    name: 'Venetian marble',
    binder: '#e8e0cf',
    stones: ['#f4efe4', '#f4efe4', '#d8cdb8', '#b9c2b0', '#8f9a8c', '#c9a083', '#a9694f', '#3d4440', '#d9b9a3'],
    veined: true,
    brass: false,
  },
  {
    id: 'glass',
    name: 'Recycled glass',
    binder: '#2c3136',
    stones: ['#2f8f8b', '#2f8f8b', '#e0a43a', '#3465b8', '#a8dcd1', '#e8eee9', '#b8442f', '#7fb33f'],
    veined: false,
    brass: false,
  },
  {
    id: 'brass',
    name: 'Brass and bone',
    binder: '#1f2b25',
    stones: ['#e9e1cd', '#e9e1cd', '#cbb892', '#b0623f', '#b0623f', '#6f7d62', '#2a3a33', '#d9a35a'],
    veined: true,
    brass: true,
  },
  {
    id: 'mono',
    name: 'Monochrome',
    binder: '#c7c4bc',
    stones: ['#121212', '#121212', '#2e2e2e', '#555453', '#8c8a86', '#f1efe9', '#f1efe9', '#1d1d1d'],
    veined: false,
    brass: false,
  },
];

export const BINDERS: readonly Binder[] = [
  { id: 'cement', name: 'Cement white', hex: '#e8e0cf' },
  { id: 'sand', name: 'Sand', hex: '#c9b48e' },
  { id: 'oxblood', name: 'Oxblood', hex: '#6d2b2b' },
  { id: 'ink', name: 'Ink blue', hex: '#1d2d4a' },
  { id: 'graphite', name: 'Graphite', hex: '#2c3136' },
];

export type LayerId = 'dust' | 'medium' | 'large';
export const LAYERS: readonly LayerId[] = ['dust', 'medium', 'large'];

export interface LayerPlan {
  id: LayerId;
  count: number;
  /** Chip width range, px; heights run from 0.85 of the minimum to the maximum. */
  min: number;
  max: number;
  relax: number;
}

const CAPS: Record<LayerId, [number, number]> = { large: [70, 40], medium: [260, 150], dust: [700, 320] };
const COVER: Record<LayerId, number> = { large: 0.22, medium: 0.2, dust: 0.12 };
const SCALE: Record<LayerId, number> = { large: 1, medium: 0.45, dust: 0.17 };

/** Chip counts follow the slab's area (coverage over the average chip's area), bounded, lighter on a card. */
export function plan(width: number, height: number, preview: boolean): LayerPlan[] {
  const area = width * height;
  const base = Math.min(90, Math.max(34, Math.min(width, height) * 0.13));
  return LAYERS.map((id) => {
    const s = Math.max(id === 'dust' ? 5 : 8, base * SCALE[id]);
    const min = s * 0.7;
    const max = s * 1.5;
    const avg = ((min + max) / 2) * ((min * 0.6 + max) / 2);
    const cap = CAPS[id][preview ? 1 : 0];
    const count = Math.max(8, Math.min(cap, Math.round((area * COVER[id]) / (avg * 0.75))));
    return { id, count, min: Math.round(min), max: Math.round(max), relax: id === 'large' ? 30 : id === 'medium' ? 20 : 6 };
  });
}

export function layerSeed(seed: number, id: LayerId): number {
  return seed * 7 + LAYERS.indexOf(id) * 131 + 11;
}

/** One layer of chips: scattered points, an irregular noise outline each, a stone colour, a dark rim. */
export function chipCode(mix: Mix, p: LayerPlan, seed: number, width: number, height: number): string {
  const stones = p.id === 'dust' ? mix.stones.slice(0, 7) : mix.stones;
  const vein = mix.veined && p.id !== 'dust' ? `linear-gradient(@r(360deg), #0000 42%, color-mix(in srgb, var(--c), #fff 30%) 47%, #0000 52%),` : '';
  const sides = p.id === 'dust' ? 8 : 12;
  return `
    @grid: ${p.count}x1 / 100%;
    @seed: ${layerSeed(seed, p.id)};
    @place: @plot.scatter(square; aspect: ${(width / height).toFixed(3)}; relax: ${p.relax}; scale: 1.03; seed: ${layerSeed(seed, p.id)});
    @size: @r(${p.min}px, ${p.max}px) @r(${Math.round(p.min * 0.85)}px, ${p.max}px);
    --c: @p(${stones.join(', ')});
    rotate: @r(360deg);
    clip-path: @shape(points: ${sides}; r: @R.t(.58, 1));
    background:
      linear-gradient(135deg, #ffffff30, #0000 48%),
      ${vein}
      radial-gradient(closest-side, var(--c) 80%, color-mix(in srgb, var(--c), #000 38%));
  `;
}

export interface Strip {
  /** 'h' and 'v' are full-width bands at `at` percent; 'ring' is a circle at (at, at2) of radius `r` px. */
  kind: 'h' | 'v' | 'ring';
  at: number;
  at2: number;
  r: number;
}

function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function strips(seed: number, width: number, height: number): Strip[] {
  const r = rng(seed);
  const m = Math.min(width, height);
  const out: Strip[] = [
    { kind: 'h', at: 22 + r() * 18, at2: 0, r: 0 },
    { kind: 'h', at: 62 + r() * 16, at2: 0, r: 0 },
    { kind: 'v', at: 18 + r() * 22, at2: 0, r: 0 },
    { kind: 'v', at: 58 + r() * 24, at2: 0, r: 0 },
    { kind: 'ring', at: 30 + r() * 40, at2: 30 + r() * 40, r: m * (0.16 + r() * 0.1) },
  ];
  return out;
}

const BRASS = '#7a5a22, #d9b45a 38%, #f6e3a0 52%, #b88c3a 72%, #6b4d1c';

/** Brass inlay as gradients on one cell; empty (a clear cell) for mixes without it. */
export function inlayCode(mix: Mix, seed: number, width: number, height: number): string {
  if (!mix.brass) return `@grid: 1 / 100%;\n    background: none;`;
  const w = width < 480 ? 3 : 5;
  const layers = strips(seed, width, height).map((s) => {
    if (s.kind === 'h') return `linear-gradient(${BRASS}) 0 ${s.at.toFixed(1)}% / 100% ${w}px no-repeat`;
    if (s.kind === 'v') return `linear-gradient(90deg, ${BRASS}) ${s.at.toFixed(1)}% 0 / ${w}px 100% no-repeat`;
    const r = Math.round(s.r);
    return `radial-gradient(circle at ${s.at.toFixed(1)}% ${s.at2.toFixed(1)}%, #0000 ${r - 1}px, #7a5a22 ${r}px, #f0d98c ${r + w / 2}px, #8a6724 ${r + w}px, #0000 ${r + w + 1}px)`;
  });
  return `@grid: 1 / 100%;\n    background:\n      ${layers.join(',\n      ')};\n    filter: drop-shadow(0 1px 1px #0008);`;
}

/** The sheen: a soft pool of light under the pointer and a broad band that slides across the slab with it. */
export function sheenCode(): string {
  return `
    @grid: 1 / 100%;
    background:
      radial-gradient(circle 300px at @ux(*1px) @uy(*1px), #ffffff4a, #ffffff00 72%),
      linear-gradient(110deg, #ffffff00 $(@ux / @uw * 70 + 4)%, #ffffff26 $(@ux / @uw * 70 + 14)%, #ffffff00 $(@ux / @uw * 70 + 26)%),
      linear-gradient(180deg, #ffffff10, #0000 30%, #00000026);
  `;
}

export interface PourState {
  phase: 'idle' | 'cover' | 'hold' | 'reveal';
  /** Position of the squeegee, 0 to 1 across the slab. */
  edge: number;
}

export const POUR_MS = { cover: 520, hold: 140, reveal: 640 } as const;
export const POUR_TOTAL = POUR_MS.cover + POUR_MS.hold + POUR_MS.reveal;

const ease = (x: number): number => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x));

/** The squeegee wipe: slurry is pushed across the old slab, the new one is cast, then the slurry is scraped off. */
export function pourState(elapsed: number): PourState {
  if (elapsed < 0 || elapsed >= POUR_TOTAL) return { phase: 'idle', edge: 0 };
  if (elapsed < POUR_MS.cover) return { phase: 'cover', edge: ease(elapsed / POUR_MS.cover) };
  if (elapsed < POUR_MS.cover + POUR_MS.hold) return { phase: 'hold', edge: 1 };
  return { phase: 'reveal', edge: ease((elapsed - POUR_MS.cover - POUR_MS.hold) / POUR_MS.reveal) };
}

/** Clip for the slurry sheet: its right edge bulges ahead of the blade while covering, then its left edge is scraped. */
export function slurryClip(s: PourState): string {
  const e = s.edge * 100;
  if (s.phase === 'cover') {
    const b = Math.min(4, (100 - e) * 0.5, e * 0.5 + 0.5);
    return `polygon(0 0, ${e}% 0, ${e + b}% 50%, ${e}% 100%, 0 100%)`;
  }
  if (s.phase === 'hold') return 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
  if (s.phase === 'reveal') return `polygon(${e}% 0, 100% 0, 100% 100%, ${e}% 100%)`;
  return 'polygon(0 0, 0 0, 0 0)';
}

export function ghostPath(t: number): readonly [number, number] {
  return [0.5 + 0.38 * Math.sin(t * 0.5) + 0.06 * Math.sin(t * 1.7), 0.45 + 0.3 * Math.sin(t * 0.77 + 1) + 0.05 * Math.cos(t * 2.1)];
}

export function nextOf<T>(list: readonly T[], item: T): T {
  return list[(list.indexOf(item) + 1) % list.length]!;
}
