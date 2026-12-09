// A COLR/CPAL colour font built in code: layered badges, three palettes
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { circle, ring, star } from './shapes.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each badge is one character: a base glyph whose COLR layers are other glyphs, coloured from a CPAL palette.' });

  // 1. Plain glyphs: the pieces (no unicode) and three base glyphs whose own outline is the
  //    fallback a renderer without colour support would draw. A crafted glyph needs its
  //    index passed: COLR layers are looked up by it (see traps).
  const glyphs: opentype.Glyph[] = [];
  const g = (name: string, path: opentype.Path, unicode?: number): opentype.Glyph => {
    const glyph = new opentype.Glyph({ name, unicode, index: glyphs.length, advanceWidth: 1000, path });
    glyphs.push(glyph);
    return glyph;
  };
  g('.notdef', new opentype.Path());
  const disc = g('disc', circle(500, 350, 420));
  const halo = g('halo', ring(500, 350, 420, 340));
  const sun = g('sun', star(500, 350, 300, 130, 12));
  const spark = g('spark', star(500, 350, 260, 70, 4));
  const dot = g('dot', circle(500, 350, 110));
  const moon = g('moon', circle(590, 420, 300));
  const A = g('A', circle(500, 350, 420), 65);
  const B = g('B', circle(500, 350, 420), 66);
  const C = g('C', circle(500, 350, 420), 67);

  const font = new opentype.Font({
    familyName: 'OTJS Badges',
    styleName: 'Color',
    unitsPerEm: 1000,
    ascender: 800,
    descender: -200,
    glyphs,
  });
  // A crafted font has no kern table, and kerning (on by default) reads its pairs: give it none.
  font.kerningPairs = {};

  // 2. CPAL: palettes of four colours each. The first add() creates the table.
  font.palettes.add(['#1f3b73', '#ffc857', '#ff6b4a', '#f4f1ea']);
  font.palettes.add(['#0d4f3c', '#7dff9b', '#5ad1ff', '#ffffff']);
  font.palettes.add(['#4a1f5c', '#ff4fd8', '#ffc857', '#ffe8fb']);

  // 3. COLR: each base glyph gets a stack of piece glyphs, bottom first, each with a
  //    palette entry index.
  font.layers.add(A.index, [
    { glyph: disc, paletteIndex: 0 },
    { glyph: sun, paletteIndex: 1 },
    { glyph: halo, paletteIndex: 2 },
    { glyph: dot, paletteIndex: 3 },
  ]);
  font.layers.add(B.index, [
    { glyph: disc, paletteIndex: 0 },
    { glyph: moon, paletteIndex: 3 },
    { glyph: halo, paletteIndex: 1 },
  ]);
  font.layers.add(C.index, [
    { glyph: disc, paletteIndex: 2 },
    { glyph: spark, paletteIndex: 3 },
    { glyph: halo, paletteIndex: 0 },
    { glyph: dot, paletteIndex: 1 },
  ]);

  let text = stage.preview ? 'ABC' : 'ABCBA';
  let palette = 0;
  stage.frame((t) => {
    stage.clear();
    const size = Math.min(stage.height * 0.62, (stage.width * 0.9) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const y = stage.height / 2 + size * 0.22 + Math.sin(t / 400) * 3;
    // usePalette picks the CPAL palette; getPath returns one path per layer, already coloured.
    font.getPath(text, x, y, size, { usePalette: palette }).draw(stage.ctx);
    stage.ctx.fillStyle = INK;
    stage.ctx.font = '12px system-ui, sans-serif';
    stage.ctx.fillText(`usePalette: ${palette}`, 10, stage.height - 10);
  });

  if (stage.preview) stage.every(1400, () => (palette = (palette + 1) % 3));
  stage.select('Palette', {
    options: [0, 1, 2].map((p) => ({ value: p, label: `palette ${p}` })),
    onChange: (p) => (palette = p),
  });
  stage.text('Text (A, B, C)', { value: text, onChange: (v) => (text = v.replace(/[^ABC ]/gi, '').toUpperCase() || 'A') });
  return stage.dispose;
};

export default mount;
