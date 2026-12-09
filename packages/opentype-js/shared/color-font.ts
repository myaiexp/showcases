// Crafted fonts for Palettes and Layers: shapeFont() has shapes, colorFont() adds COLR/CPAL
import * as opentype from 'opentype.js';

/** Glyph ids of the crafted font: the four colour glyphs (letters A to D), then the plain pieces. */
export const GLYPH = {
  notdef: 0,
  space: 1,
  badge: 2,
  flag: 3,
  face: 4,
  house: 5,
  disc: 6,
  ring: 7,
  star: 8,
  shine: 9,
  pole: 10,
  cloth: 11,
  emblem: 12,
  eyeL: 13,
  eyeR: 14,
  smile: 15,
  wall: 16,
  roof: 17,
  door: 18,
  window: 19,
} as const;

/** The letters that hold the colour glyphs once colorFont() has layered them. */
export const LETTERS = 'ABCD';

/** What each colour slot (a paletteIndex in a layer) is used for. */
export const SLOT_NAMES = ['body', 'accent', 'detail', 'light', 'ink'] as const;

/** Three palettes of five colours: one per CPAL palette in colorFont(). */
export const PALETTES = [
  { name: 'sunset', colors: ['#ffb300', '#e8412c', '#9b3fb5', '#fff3c4', '#2a1a2e'] },
  { name: 'ocean', colors: ['#1ea7d8', '#0b4f8a', '#27d6a7', '#e6fbff', '#07213a'] },
  { name: 'forest', colors: ['#7ccf4a', '#2f7d32', '#d9a521', '#f4ffd9', '#1b2a14'] },
] as const;

/** The pieces each colour glyph is built from, bottom layer first, with the colour slot of each. */
export const RECIPES: Record<string, { piece: keyof typeof GLYPH; slot: number }[]> = {
  badge: [
    { piece: 'disc', slot: 0 },
    { piece: 'ring', slot: 1 },
    { piece: 'star', slot: 2 },
    { piece: 'shine', slot: 3 },
  ],
  flag: [
    { piece: 'pole', slot: 4 },
    { piece: 'cloth', slot: 0 },
    { piece: 'emblem', slot: 3 },
  ],
  face: [
    { piece: 'disc', slot: 0 },
    { piece: 'eyeL', slot: 4 },
    { piece: 'eyeR', slot: 4 },
    { piece: 'smile', slot: 4 },
  ],
  house: [
    { piece: 'wall', slot: 0 },
    { piece: 'roof', slot: 1 },
    { piece: 'door', slot: 2 },
    { piece: 'window', slot: 3 },
  ],
};

const K = 0.5523;

/** A circle or ellipse as four cubic curves; `reverse` winds it the other way, to cut a hole. */
function ellipse(p: opentype.Path, cx: number, cy: number, rx: number, ry: number, reverse = false): void {
  const kx = rx * K;
  const ky = ry * K;
  p.moveTo(cx + rx, cy);
  if (!reverse) {
    p.curveTo(cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry);
    p.curveTo(cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy);
    p.curveTo(cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry);
    p.curveTo(cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy);
  } else {
    p.curveTo(cx + rx, cy - ky, cx + kx, cy - ry, cx, cy - ry);
    p.curveTo(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy);
    p.curveTo(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry);
    p.curveTo(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy);
  }
  p.close();
}

function polygon(p: opentype.Path, pts: [number, number][]): void {
  pts.forEach(([x, y], i) => (i === 0 ? p.moveTo(x, y) : p.lineTo(x, y)));
  p.close();
}

function star(p: opentype.Path, cx: number, cy: number, outer: number, inner: number): void {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outer : inner;
    pts.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]);
  }
  polygon(p, pts);
}

/** Every glyph of the font, in GLYPH order: name, unicode (the colour glyphs only), width, outline. */
function outlines(): { name: string; unicode?: number; width: number; path: opentype.Path }[] {
  const make = (draw: (p: opentype.Path) => void): opentype.Path => {
    const p = new opentype.Path();
    draw(p);
    return p;
  };
  const rect = (x1: number, y1: number, x2: number, y2: number) => make((p) => polygon(p, [[x1, y1], [x2, y1], [x2, y2], [x1, y2]]));
  const disc = make((p) => ellipse(p, 500, 380, 360, 360));
  return [
    { name: '.notdef', width: 650, path: new opentype.Path() },
    { name: 'space', unicode: 32, width: 400, path: new opentype.Path() },
    // The colour glyphs' own outlines are the plain fallback: one silhouette each.
    { name: 'badge', unicode: 65, width: 1000, path: disc },
    { name: 'flag', unicode: 66, width: 1000, path: make((p) => polygon(p, [[140, 0], [200, 0], [200, 740], [880, 740], [880, 300], [200, 300], [140, 760]])) },
    { name: 'face', unicode: 67, width: 1000, path: make((p) => ellipse(p, 500, 380, 360, 360)) },
    { name: 'house', unicode: 68, width: 1000, path: make((p) => polygon(p, [[160, 0], [840, 0], [840, 420], [900, 420], [500, 780], [100, 420], [160, 420]])) },
    { name: 'disc', width: 1000, path: make((p) => ellipse(p, 500, 380, 360, 360)) },
    { name: 'ring', width: 1000, path: make((p) => (ellipse(p, 500, 380, 360, 360), ellipse(p, 500, 380, 285, 285, true))) },
    { name: 'star', width: 1000, path: make((p) => star(p, 500, 380, 250, 105)) },
    { name: 'shine', width: 1000, path: make((p) => ellipse(p, 350, 590, 85, 42)) },
    { name: 'pole', width: 1000, path: rect(140, 0, 200, 760) },
    {
      name: 'cloth',
      width: 1000,
      path: make((p) => {
        p.moveTo(200, 740);
        p.curveTo(380, 810, 560, 670, 880, 740);
        p.lineTo(880, 330);
        p.curveTo(560, 260, 380, 400, 200, 330);
        p.close();
      }),
    },
    { name: 'emblem', width: 1000, path: make((p) => ellipse(p, 540, 535, 95, 95)) },
    { name: 'eyeL', width: 1000, path: make((p) => ellipse(p, 370, 470, 48, 60)) },
    { name: 'eyeR', width: 1000, path: make((p) => ellipse(p, 630, 470, 48, 60)) },
    {
      name: 'smile',
      width: 1000,
      path: make((p) => {
        p.moveTo(300, 290);
        p.quadTo(500, 70, 700, 290);
        p.quadTo(500, 200, 300, 290);
        p.close();
      }),
    },
    { name: 'wall', width: 1000, path: rect(160, 0, 840, 430) },
    { name: 'roof', width: 1000, path: make((p) => polygon(p, [[90, 410], [910, 410], [500, 790]])) },
    { name: 'door', width: 1000, path: rect(230, 0, 410, 300) },
    { name: 'window', width: 1000, path: rect(560, 190, 740, 370) },
  ];
}

/**
 * A crafted font with the four base glyphs (A badge, B flag, C face, D house) and the plain
 * pieces they are made of, and no COLR or CPAL. Each call returns a new Font.
 */
export function shapeFont(): opentype.Font {
  const glyphs = outlines().map(
    (g, index) => new opentype.Glyph({ index, name: g.name, unicode: g.unicode, advanceWidth: g.width, path: g.path }),
  );
  const font = new opentype.Font({
    familyName: 'Otjs Shapes',
    styleName: 'Regular',
    unitsPerEm: 1000,
    ascender: 800,
    descender: -200,
    glyphs,
  });
  // A crafted Font has no kerningPairs, and getPath's default kerning would throw on it.
  font.kerningPairs = {};
  return font;
}

/** shapeFont() plus a CPAL with the three PALETTES and COLR layers on the four base glyphs. */
export function colorFont(): opentype.Font {
  const font = shapeFont();
  // palettes.add on a font with no CPAL creates the table and makes this the first palette.
  for (const palette of PALETTES) font.palettes.add([...palette.colors]);
  for (const [name, layers] of Object.entries(RECIPES)) {
    font.layers.add(
      GLYPH[name as keyof typeof GLYPH],
      layers.map((l) => ({ glyph: font.glyphs.get(GLYPH[l.piece]), paletteIndex: l.slot })),
    );
  }
  return font;
}
