// Endpapers: pure state-to-code builders and layout, no DOM

export interface Ink {
  id: string;
  label: string;
  color: string;
}

/** Marbling pigments, named the way a colourman would sell them. */
export const INKS: readonly Ink[] = [
  { id: 'prussian', label: 'Prussian blue', color: '#12306b' },
  { id: 'madder', label: 'Madder red', color: '#b3263a' },
  { id: 'chrome', label: 'Chrome yellow', color: '#f1b81f' },
  { id: 'viridian', label: 'Viridian', color: '#0f7a62' },
  { id: 'ochre', label: 'Yellow ochre', color: '#c98a2b' },
  { id: 'lamp', label: 'Lamp black', color: '#1c1a1d' },
  { id: 'vermilion', label: 'Vermilion', color: '#e2461f' },
  { id: 'violet', label: 'Mineral violet', color: '#5a2a82' },
];

export const PAPER = '#f4ecd7';

/** How many drops fall, and how big each is (a share of the sheet's height). */
export const DROPS = [
  { id: 'few', label: 'Few', n: 16, size: 10 },
  { id: 'some', label: 'Some', n: 44, size: 7.5 },
  { id: 'many', label: 'Many', n: 110, size: 5 },
] as const;

/** Comb passes: one `comb` option per pull, each `spacing angle`. */
export const COMBS = [
  { id: 'gelder', label: 'Gelder', comb: '13% 90deg' },
  { id: 'nonpareil', label: 'Nonpareil', comb: '4% 90deg' },
  { id: 'peacock', label: 'Peacock', comb: '12% 90deg, 5.5% 0deg' },
] as const;

/** Percent of ink A in the mixed third ink. */
export const MIX = [90, 70, 50, 30, 10] as const;

export interface Cloth {
  id: string;
  label: string;
  /** Three rows of three: the cloth's mesh gradient points. */
  mesh: readonly [string, string, string][];
  /** The swatch colour on the chip. */
  chip: string;
}

export const CLOTHS: readonly Cloth[] = [
  {
    id: 'oxblood',
    label: 'Oxblood',
    chip: '#6e1a24',
    mesh: [
      ['#b23a4b', '#7a1624', '#c4485a'],
      ['#58101b', '#9a2a3b', '#3d0a13'],
      ['#8f2535', '#440913', '#a63243'],
    ],
  },
  {
    id: 'prussian',
    label: 'Navy',
    chip: '#1c2f52',
    mesh: [
      ['#3b5f9e', '#1a2d50', '#4a73b5'],
      ['#101d38', '#2c4b82', '#0b1429'],
      ['#2a4880', '#0d1830', '#35599a'],
    ],
  },
  {
    id: 'bottle',
    label: 'Bottle green',
    chip: '#1c4a3a',
    mesh: [
      ['#3a8468', '#1b4638', '#47967a'],
      ['#0e2d23', '#2c6a53', '#092017'],
      ['#2a6a52', '#0b241b', '#348060'],
    ],
  },
];

export interface BenchState {
  /** The two ink chips picked, older first. */
  inks: [number, number];
  /** Whether a third ink, mixed from the two with @pigment, is on the bath too. */
  blend: boolean;
  /** Which MIX step the third ink uses. */
  mix: number;
  drops: number;
  comb: number;
  cloth: number;
  /** The sheet's seed: the same seed lays the same drops. */
  seed: string;
}

export const initialState = (): BenchState => ({ inks: [0, 2], blend: true, mix: 2, drops: 1, comb: 0, cloth: 0, seed: 'first-pull' });

const at = <T>(list: readonly T[], i: number): T => list[Math.min(list.length - 1, Math.max(0, Math.floor(i) || 0))]!;

/** Taps an ink chip: a new ink replaces the older of the two; a picked one stays put. */
export function pickInk(inks: readonly [number, number], i: number): [number, number] {
  return inks.includes(i) ? [inks[0], inks[1]] : [inks[1], i];
}

/** The `@pigment()` call that mixes ink A and ink B, `pctA` percent of A. */
export function pigmentCall(a: string, b: string, pctA: number): string {
  return `@pigment(${a} ${pctA}%, ${b})`;
}

/** The mixed ink of the current state, as css-doodle code. */
export function blendCall(s: BenchState): string {
  return pigmentCall(at(INKS, s.inks[0]).color, at(INKS, s.inks[1]).color, at(MIX, s.mix));
}

/** The colours handed to @marble: paper first, then the inks. */
export function sheetColors(s: BenchState): string {
  const list = [PAPER, at(INKS, s.inks[0]).color, at(INKS, s.inks[1]).color];
  if (s.blend) list.push(blendCall(s));
  return list.join(', ');
}

/** Seconds a sheet takes to take all its drops. */
export const FALL = 2.4;

/**
 * The marbled sheet. While `falling`, `drops` is math in the shader's time t, so the drops
 * land one after another; once they have all landed the same sheet is compiled again with a
 * plain count, which stops the shader from redrawing a picture that no longer changes.
 */
export function sheetCode(s: BenchState, falling: boolean): string {
  const d = at(DROPS, s.drops);
  const rate = Math.round((d.n / FALL) * 100) / 100;
  const drops = falling ? `min(t * ${rate}, ${d.n})` : `${d.n}`;
  return `
    @use: marble, pigment;
    @seed: ${s.seed};
    @grid: 1 / 100%;
    @content: @marble(
      colors: ${sheetColors(s)};
      drops: ${drops};
      size: ${d.size}%;
      comb: ${at(COMBS, s.comb).comb};
    );
  `;
}

/** The cloth: a mesh gradient with the tone drifting like woven bookcloth. */
export function clothCode(s: BenchState): string {
  const rows = at(CLOTHS, s.cloth).mesh.map((r) => r.join(' ')).join(',\n      ');
  return `
    @use: gradient-2d;
    @grid: 1 / 100%;
    @content: @mesh-gradient(
      ${rows}
    );
  `;
}

/** Two springs, read back from a computed style: a soft settle and a lively one. */
export function springCode(): string {
  return `
    @use: spring;
    @grid: 1 / 1px;
    --soft: @spring(.18);
    --lively: @spring(.42);
  `;
}

/** The dish of the mix: A to B in five steps, each cell painted by `@pigment()`. */
export function dishCode(s: BenchState): string {
  const a = at(INKS, s.inks[0]).color;
  const b = at(INKS, s.inks[1]).color;
  return `
    @use: pigment;
    @grid: 5x1 / 100%;
    background: @pigment(${a} $(${MIX[0]} - (@x - 1) * ${(MIX[0] - MIX[4]) / 4})%, ${b});
  `;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Layout {
  book: Rect;
  /** The marbled sheet, inside the book's turn-ins (aspect SHEET_ASPECT). */
  sheet: Rect;
  panel: Rect | null;
  side: boolean;
}

/** Width over height of the open sheet: two portrait pages side by side. */
export const SHEET_ASPECT = 1.5;
/** On a phone the book is taller: the sheet is cropped to its middle, around the gutter. */
export const PHONE_ASPECT = 1.1;
const PAD = 0.065;
export const PANEL_W = 300;

/** Book width over height for a sheet of this aspect, the turn-in being PAD of the width all round. */
const bookAspect = (sheet: number): number => 1 / ((1 - 2 * PAD) / sheet + 2 * PAD);

/** Where the book and the control panel go in a w x h stage. A card has no panel. */
export function layout(w: number, h: number, preview: boolean): Layout {
  const fit = (aw: number, ah: number, x: number, y: number, ratio: number): Rect => {
    const bh = Math.min(ah, aw / ratio);
    const bw = bh * ratio;
    return { x: x + (aw - bw) / 2, y: y + (ah - bh) / 2, w: bw, h: bh };
  };
  const inner = (b: Rect): Rect => {
    const p = b.w * PAD;
    return { x: b.x + p, y: b.y + p, w: b.w - 2 * p, h: b.h - 2 * p };
  };
  const done = (book: Rect, panel: Rect | null, side: boolean): Layout => ({ book, sheet: inner(book), panel, side });
  const wide = bookAspect(SHEET_ASPECT);
  if (preview) return done(fit(w - 24, h - 24, 12, 12, wide), null, false);
  if (w >= 760) {
    const panel = { x: w - PANEL_W - 24, y: 16, w: PANEL_W, h: h - 32 };
    return done(fit(w - PANEL_W - 64, h - 48, 24, 24, wide), panel, true);
  }
  const ratio = bookAspect(PHONE_ASPECT);
  const book = fit(w - 20, Math.min(h * 0.44, (w - 20) / ratio), 10, 10, ratio);
  const top = book.y + book.h + 8;
  return done(book, { x: 0, y: top, w, h: Math.max(0, h - top) }, false);
}

/** The shader's raster size: bounded, and scaled up by CSS to the sheet. */
export function raster(preview: boolean): { w: number; h: number } {
  const w = preview ? 420 : 760;
  return { w, h: w / SHEET_ASPECT };
}

/** What the card does on its own: the n-th pull picks inks, drops and combs. */
export function cardStep(n: number): Partial<BenchState> {
  const looks: Partial<BenchState>[] = [
    { inks: [0, 2], blend: true, mix: 2, drops: 1, comb: 0, cloth: 0 },
    { inks: [1, 3], blend: true, mix: 1, drops: 2, comb: 1, cloth: 1 },
    { inks: [7, 4], blend: false, mix: 2, drops: 0, comb: 2, cloth: 2 },
    { inks: [6, 0], blend: true, mix: 3, drops: 1, comb: 2, cloth: 0 },
  ];
  return { ...looks[n % looks.length], seed: `card-pull-${n}` };
}
