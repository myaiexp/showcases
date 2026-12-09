// A typeable font crafted from a 5x7 bitmap: each lit pixel becomes a square contour of a Path
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { BITMAPS } from '../../shared/pixel-bitmaps.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const PHRASES = ['PIXEL FONT', 'HELLO 2026', 'CRAFTED!', 'ZERO TO NINE'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type: A-Z, 0-9, ! and ?. Each character is a bitmap such as ".###./#...#/…" and each lit pixel one square.' });
  const g = stage.ctx;

  const cell = 100; // font units per pixel
  const glyphs = [new opentype.Glyph({ name: '.notdef', advanceWidth: 700, path: new opentype.Path(), index: 0 })];
  glyphs.push(new opentype.Glyph({ name: 'space', unicode: 32, advanceWidth: 700, path: new opentype.Path(), index: 1 }));

  for (const [ch, bitmap] of Object.entries(BITMAPS)) {
    const path = new opentype.Path();
    bitmap.split('/').forEach((row, r) => {
      [...row].forEach((pixel, c) => {
        if (pixel !== '#') return;
        // y runs up in font units, so row 0 (the top of the letter) is y = 600.
        const x = c * cell;
        const y = (6 - r) * cell;
        path.moveTo(x, y);
        path.lineTo(x, y + cell);
        path.lineTo(x + cell, y + cell);
        path.lineTo(x + cell, y);
        path.close();
      });
    });
    glyphs.push(new opentype.Glyph({ name: ch, unicode: ch.charCodeAt(0), advanceWidth: 700, path, index: glyphs.length }));
  }

  const font = new opentype.Font({ familyName: 'PixelCraft', styleName: 'Regular', unitsPerEm: 1000, ascender: 800, descender: -200, glyphs });
  font.kerningPairs = {};

  let text = PHRASES[0]!;
  let reveal = 99;
  function draw() {
    stage.clear();
    const size = Math.min(stage.height * 0.4, (stage.width * 0.88) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const baseline = stage.height * 0.5 + size * 0.35;
    // Typed one letter at a time in the card; every paths gets its own fill.
    const shown = text.slice(0, reveal);
    const paths = font.getPaths(shown, x, baseline, size, { fill: INK });
    paths.forEach((p, i) => {
      p.fill = i === paths.length - 1 && reveal < text.length ? ACCENT : INK;
      p.draw(g);
    });
  }

  draw();
  if (stage.preview) {
    let n = 0;
    reveal = 0;
    stage.every(220, () => {
      reveal++;
      if (reveal > text.length + 6) {
        text = PHRASES[++n % PHRASES.length]!;
        reveal = 0;
      }
      draw();
    });
  }
  stage.text('Text', { value: text, onChange: (v) => { text = v.toUpperCase() || ' '; draw(); } });
  return stage.dispose;
};

export default mount;
