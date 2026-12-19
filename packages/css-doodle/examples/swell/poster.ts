// Pure logic for Swell: poster layout, square-cell grid sizing, the three plates' doodle code, ghost path
export type Plate = 'discs' | 'bars' | 'chevrons';
export const PLATES: readonly Plate[] = ['discs', 'bars', 'chevrons'];
export const PLATE_NAME: Record<Plate, string> = { discs: 'Discs', bars: 'Bars', chevrons: 'Chevrons' };
const ROMAN: Record<Plate, string> = { discs: 'I', bars: 'II', chevrons: 'III' };

export interface Ink {
  id: string;
  name: string;
  hex: string;
}
export const INKS: readonly Ink[] = [
  { id: 'vermilion', name: 'Vermilion', hex: '#e8381b' },
  { id: 'cobalt', name: 'Cobalt', hex: '#1c4fd8' },
  { id: 'saffron', name: 'Saffron', hex: '#f2a007' },
  { id: 'viridian', name: 'Viridian', hex: '#0b8f6a' },
];

export const PAPER = '#eee8da';
export const BLACK = '#0d0d0d';

export interface Layout {
  /** The poster's margin around the frame, px. */
  pad: number;
  /** Height of the typographic band along the bottom, px. */
  band: number;
  cols: number;
  rows: number;
  cell: number;
  /** The frame (a ruled box) above the band; the field sits inside it with `inset` of air all round. */
  frameLeft: number;
  frameTop: number;
  frameW: number;
  frameH: number;
  inset: number;
  /** The field's box (exactly cols * cell by rows * cell), page-relative. */
  left: number;
  top: number;
  fieldW: number;
  fieldH: number;
}

/** Band height: the full view needs room for controls; narrow ones stack the controls under the title. */
export function bandHeight(width: number, preview: boolean): number {
  if (preview) return width < 420 ? 62 : 72;
  return width >= 760 ? 112 : width >= 480 ? 150 : 176;
}

/**
 * Cells are square, about `width / 46` px (dense: ~800 at 1200 wide), never under 20 (16 on a
 * card). The count follows the area. The field is inset from its frame so pulled and enlarged
 * elements never reach the frame's edge.
 */
export function layout(width: number, height: number, preview: boolean): Layout {
  const pad = preview ? 8 : width < 480 ? 10 : 16;
  const band = bandHeight(width, preview);
  const frameW = Math.max(80, width - pad * 2);
  const frameH = Math.max(80, height - band - pad * 2);
  const inset = preview ? 8 : width < 480 ? 12 : 20;
  const availW = frameW - inset * 2;
  const availH = frameH - inset * 2;
  const target = preview ? Math.max(16, width / 32) : Math.max(20, width / 46);
  const cols = Math.max(4, Math.round(availW / target));
  const cell = availW / cols;
  const rows = Math.max(3, Math.floor(availH / cell));
  const fieldW = cols * cell;
  const fieldH = rows * cell;
  const frameLeft = pad;
  const frameTop = pad;
  return {
    pad,
    band,
    cols,
    rows,
    cell,
    frameLeft,
    frameTop,
    frameW,
    frameH,
    inset,
    left: frameLeft + inset + (availW - fieldW) / 2,
    top: frameTop + inset + (availH - fieldH) / 2,
    fieldW,
    fieldH,
  };
}

/** The poster's series line, built from the plate and the field it ran on. */
export function seriesLine(plate: Plate, cols: number, rows: number): string {
  return `Plate ${ROMAN[plate]} / ${PLATE_NAME[plate]} / ${cols * rows} elements`;
}

/** A pointer path in 0..1 of the field: a slow looping figure with a small wobble. */
export function ghostPath(t: number): readonly [number, number] {
  return [0.5 + 0.34 * Math.sin(t * 0.55) + 0.08 * Math.sin(t * 1.9), 0.5 + 0.32 * Math.sin(t * 0.83 + 1) + 0.06 * Math.cos(t * 2.3)];
}

export function nextOf<T>(list: readonly T[], item: T): T {
  return list[(list.indexOf(item) + 1) % list.length]!;
}

/**
 * The field as one doodle. Every number the pointer touches is live CSS math from @udx/@udy inside
 * $(): a smooth falloff `k` around the pointer (`reach` px wide), added to a breathing wave that
 * comes from @dx/@dy and @t, so it moves with no recompile while the pointer does.
 */
export function fieldCode(plate: Plate, ink: Ink, cols: number, rows: number): string {
  const head = `
    @grid: ${cols}x${rows} / 100%;
    --reach: $(min(@uw, @uh) * 0.6);
    --d: $(hypot(@udx, @udy));
    --k1: $(max(0, 1 - d / reach));
    --k: $(k1 * k1 * k1 * (k1 * (k1 * 6 - 15) + 10));
    --ang: $(atan(@udy, @udx));
    --wave: $(0.5 + 0.14 * sin(@dr * 0.5 - @t / 520) + 0.1 * sin(@dx * 0.4 + @dy * 0.3 + @t / 930));
    --tint: color-mix(in oklab, ${ink.hex} $%(min(1, k * 1.6) * 100), ${BLACK});
  `;
  if (plate === 'discs') {
    // Discs are calm far away; near the pointer they swell past their cell and ripple outward.
    return `${head}
    --s: $(min(1.3, max(0.1, wave * 0.95 + 0.7 * k + 0.32 * k1 * k1 * sin(d / 8 - @t / 200))));
    background: $tint;
    border-radius: 50%;
    scale: $s;
    translate: $px(@udx * k * 0.2) $px(@udy * k * 0.2);
  `;
  }
  if (plate === 'bars') {
    // Bars lie along the wave, then spin into a pinwheel round the pointer and thicken as the lens pulls them in.
    return `${head}
    --tw: $(sin(wave * 5 - @t / 700) * 0.3 + k * 2.6 * sin(2 * ang + d / 40 - @t / 450));
    --th: $(0.2 + 0.2 * wave + 0.35 * k);
    background: $tint;
    border-radius: 999px;
    scale: 1.35 $th;
    rotate: $rad(tw);
    translate: $px(@udx * k * -0.18) $px(@udy * k * -0.18);
  `;
  }
  // Chevrons: one clean polygon, all pointing away from the pointer; only rotation and scale vary.
  return `${head}
    --sz: $(min(1.25, max(0.3, 0.45 + wave * 0.5 + 0.55 * k + 0.2 * k1 * k1 * sin(d / 9 - @t / 220))));
    background: $tint;
    clip-path: polygon(8% 0, 48% 0, 100% 50%, 48% 100%, 8% 100%, 60% 50%);
    scale: $sz;
    rotate: $rad(ang);
    translate: $px(@udx * k * 0.16) $px(@udy * k * 0.16);
  `;
}
