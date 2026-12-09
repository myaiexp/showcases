// One glyph taken apart: outline, on-curve points, control handles and the font's metric lines
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile, type FontName } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';
import { drawGuide } from './guide.ts';

const FONTS: FontName[] = ['Abril Fatface', 'Roboto Black', 'Fira Sans', 'Changa'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, hint: 'Amber squares sit on the curve; cyan dots are Bézier control points, tied to their ends by handles.' });
  const fonts = new Map<FontName, opentype.Font>();
  async function load(name: FontName): Promise<opentype.Font> {
    let f = fonts.get(name);
    if (!f) {
      f = opentype.parse(await fontFile(name));
      fonts.set(name, f);
    }
    return f;
  }
  let font = await load(FONTS[0]!);
  let char = 'g';
  let reveal = 0;

  stage.frame((_t, dt) => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    // Size the em so ascender to descender fills the pane, and centre the advance width.
    const size = (stage.height * 0.8 * font.unitsPerEm) / (font.ascender - font.descender);
    const scale = size / font.unitsPerEm;
    const x = (stage.width - glyph.advanceWidth * scale) / 2;
    const y = stage.height * 0.1 + font.ascender * scale;

    // Metric lines, in font units from the font and its OS/2 table, scaled to the pane.
    const os2 = font.tables.os2;
    const lines: [string, number][] = [
      ['ascender', font.ascender],
      ['cap height', os2.sCapHeight],
      ['x-height', os2.sxHeight],
      ['baseline', 0],
      ['descender', font.descender],
    ];
    for (const [label, v] of lines) if (v) drawGuide(c, label, y - v * scale, stage.width);
    c.strokeStyle = 'rgba(90, 209, 255, 0.35)';
    c.strokeRect(x, y - font.ascender * scale, glyph.advanceWidth * scale, (font.ascender - font.descender) * scale);

    // The outline: Glyph.getPath scales and flips the raw glyph into pane pixels.
    const path = glyph.getPath(x, y, size);
    path.fill = 'rgba(232, 230, 227, 0.12)';
    path.stroke = INK;
    path.strokeWidth = 1.5;
    path.draw(c);

    // Its commands, revealed a few at a time: handles first, then the points on top.
    reveal = Math.min(path.commands.length, reveal + dt * 30);
    const shown = path.commands.slice(0, Math.ceil(reveal));
    let px = 0;
    let py = 0;
    c.lineWidth = 1;
    for (const cmd of shown) {
      if (cmd.type === 'Z') continue;
      // A handle runs from an end point to its control point: C has two controls, Q one shared.
      let handles: number[][] = [];
      if (cmd.type === 'C') handles = [[px, py, cmd.x1, cmd.y1], [cmd.x, cmd.y, cmd.x2, cmd.y2]];
      if (cmd.type === 'Q') handles = [[px, py, cmd.x1, cmd.y1], [cmd.x, cmd.y, cmd.x1, cmd.y1]];
      for (const [ax, ay, bx, by] of handles) {
        c.strokeStyle = 'rgba(90, 209, 255, 0.6)';
        c.beginPath();
        c.moveTo(ax!, ay!);
        c.lineTo(bx!, by!);
        c.stroke();
        c.fillStyle = GUIDE;
        c.beginPath();
        c.arc(bx!, by!, 3, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = cmd.type === 'M' ? '#ff4fd8' : ACCENT;
      c.fillRect(cmd.x - 3.5, cmd.y - 3.5, 7, 7);
      px = cmd.x;
      py = cmd.y;
    }

    if (stage.preview) return;
    c.fillStyle = INK;
    c.font = '12px system-ui, sans-serif';
    c.fillText(`${font.getEnglishName('fontFamily')} · ${glyph.name} · ${path.commands.length} commands · advance ${glyph.advanceWidth}`, 10, stage.height - 10);
  });

  const show = async (name: FontName, ch: string) => {
    font = await load(name);
    char = ch;
    reveal = 0;
  };
  if (stage.preview) {
    const cycle: [FontName, string][] = [['Abril Fatface', 'g'], ['Roboto Black', 'R'], ['Fira Sans', '&'], ['Changa', 'Q'], ['Abril Fatface', 'S']];
    stage.every(2600, (i) => void show(...cycle[(i + 1) % cycle.length]!));
  }
  let fontName = FONTS[0]!;
  stage.select('Font', {
    options: FONTS.map((f) => ({ value: f, label: f })),
    onChange: (f) => {
      fontName = f;
      void show(f, char);
    },
  });
  stage.text('Character', {
    value: char,
    size: 3,
    onChange: (v) => {
      if (v) void show(fontName, [...v].at(-1)!);
    },
  });
  return stage.dispose;
};

export default mount;
