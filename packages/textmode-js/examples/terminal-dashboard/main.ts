// Terminal dashboard: a live status panel built from print(), inline [fg]/[bg]/[inv] markup and alignment
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SERVICES = ['relay', 'ingest', 'render', 'archive', 'beacon'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every coloured word comes from markup tags inside the printed strings.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  const levels = t.createGlyphRamp(' .:-=+*#%@');
  const history: number[] = [];

  t.draw(() => {
    t.background(8, 10, 16);
    const { cols, rows } = t.grid!;
    const left = -Math.floor(cols / 2) + 1;
    const top = -Math.floor(rows / 2) + 1;
    t.charColor(190, 200, 215);
    t.cellColor(8, 10, 16);

    // Header: an inverted title bar, and a clock right-aligned at the far edge.
    t.printAlign('left', 'top');
    t.print(`[inv] TEXTMODE OPS ${' '.repeat(Math.max(0, cols - 22))}[/inv]`, left - 1, top - 1);
    t.printAlign('right', 'top');
    t.print(`[bg=#1d2840] t+${t.secs.toFixed(1)}s [/bg]`, cols / 2 - 1, top - 1);

    // One row per service: a status tag and a load bar, all markup.
    t.printAlign('left', 'top');
    SERVICES.forEach((name, i) => {
      const load = 0.5 + 0.45 * Math.sin(t.secs * (0.6 + i * 0.37) + i * 1.7);
      const width = Math.max(4, Math.min(20, cols - 24));
      const filled = Math.round(load * width);
      const colour = load > 0.85 ? '#ff4d4d' : load > 0.6 ? '#ffd23f' : '#4ade80';
      const tag = load > 0.85 ? '[bg=#5a1010][fg=#ffb0b0] HOT [/fg][/bg]' : '[fg=#6ee7b7] ok  [/fg]';
      // Bars are spaces with a background colour: [bg] fills whole cells, no block glyph needed.
      const bar = `[bg=${colour}]${' '.repeat(filled)}[/bg][bg=#1a2234]${' '.repeat(width - filled)}[/bg]`;
      t.print(`${name.padEnd(8)}${tag} ${bar}`, left, top + 1 + i);
    });

    // A sparkline: the last values as glyphs from a ramp, newest on the right.
    if (t.frameCount % 3 === 0) {
      history.push(0.5 + 0.5 * Math.sin(t.secs * 2.1) * Math.cos(t.secs * 0.7));
      if (history.length > cols - 12) history.shift();
    }
    const sparkRow = top + SERVICES.length + 2;
    if (sparkRow < rows / 2 - 1) {
      t.print('[fg=#7dd3fc]traffic[/fg]', left, sparkRow);
      t.charColor(125, 211, 252);
      history.forEach((v, i) => {
        t.char(levels.at(v));
        t.push();
        t.translate(left + 9 + i, sparkRow);
        t.point();
        t.pop();
      });
    }

    // A footer line with a rotated arrow and a flipped glyph, both through markup.
    if (sparkRow + 2 < rows / 2) {
      t.charColor(120, 130, 150);
      t.printAlign('center', 'bottom');
      t.print(`uplink [rot=${Math.floor(t.secs * 90) % 360}][fg=#5ee7ff]>[/fg][/rot]  [fx]R[/fx] mirrored  [inv]q[/inv]uit`, 0, rows / 2 - 1);
    }
  });

  return stage.dispose;
};

export default mount;
