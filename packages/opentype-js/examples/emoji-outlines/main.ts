// Emoji as vector outlines: Noto Emoji's glyphs traced, then filled, in a travelling wave
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { contours } from '../../shared/flatten.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, hint: 'Each emoji is an ordinary glyph outline (Noto Emoji is monochrome), so it can be stroked, dashed and filled like text.' });
  const font = opentype.parse(await fontFile('Noto Emoji'));
  let text = '🐙🦊🐢🚀🌵🍉🎧🦋🌋🐳🍄🎈🦉🌙🔭🧭🎲🌻🐝⛵🍩🎸🦜🌈';

  interface Cell {
    path: opentype.Path;
    length: number;
    hue: number;
  }
  let cells: Cell[] = [];
  let cols = 1;
  let cell = 1;

  // Lay the emoji out in a grid: one Glyph.getPath per cell, and the outline length for dashing.
  function layout(): void {
    const chars = [...text].filter((ch) => font.hasChar(ch));
    const n = Math.max(1, chars.length);
    cols = Math.ceil(Math.sqrt((n * stage.width) / stage.height));
    const rows = Math.ceil(n / cols);
    cell = Math.min(stage.width / cols, stage.height / rows);
    const x0 = (stage.width - cols * cell) / 2;
    const y0 = (stage.height - rows * cell) / 2;
    cells = chars.map((ch, i) => {
      const glyph = font.charToGlyph(ch);
      const size = cell * 0.78;
      const x = x0 + (i % cols) * cell + (cell - (glyph.advanceWidth * size) / font.unitsPerEm) / 2;
      const y = y0 + Math.floor(i / cols) * cell + cell * 0.8;
      const path = glyph.getPath(x, y, size);
      let length = 0;
      for (const line of contours(path.commands)) {
        for (let k = 1; k < line.length; k++) length += Math.hypot(line[k]![0] - line[k - 1]![0], line[k]![1] - line[k - 1]![1]);
      }
      return { path, length, hue: (i * 360) / n };
    });
  }
  layout();

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    cells.forEach(({ path, length, hue }, i) => {
      // Each cell runs its own 0 → 1 → 0 cycle, offset along the grid like a wave.
      const phase = ((t / 2600 - (i % cols) * 0.06 - Math.floor(i / cols) * 0.1) % 1 + 1) % 1;
      const draw = Math.min(1, phase * 2.2);
      const fill = Math.max(0, Math.min(1, (phase - 0.45) * 4)) * (phase < 0.9 ? 1 : (1 - phase) * 10);
      // Path.draw fills with path.fill and strokes with path.stroke / strokeWidth, using the
      // context's line dash: one dash as long as the outline, slid into view, traces it.
      path.fill = `hsla(${hue}, 80%, 65%, ${fill * 0.9})`;
      path.stroke = `hsl(${hue}, 85%, 72%)`;
      path.strokeWidth = Math.max(1, cell / 70);
      c.setLineDash([length, length]);
      c.lineDashOffset = length * (1 - draw);
      path.draw(c);
    });
    c.setLineDash([]);
  });

  stage.text('Emoji', {
    value: text,
    onChange: (v) => {
      text = v;
      layout();
    },
  });
  return stage.dispose;
};

export default mount;
