// Cursor: t.cursor(name) sets the CSS cursor over the canvas, here one per zone under the mouse
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move across the three zones and watch the mouse pointer change.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.ghost(t);
  const zones = [
    { name: 'crosshair', glyph: '+', rgb: [120, 255, 190] },
    { name: 'pointer', glyph: '>', rgb: [255, 200, 100] },
    { name: 'not-allowed', glyph: 'x', rgb: [255, 110, 110] },
  ] as const;
  let current = 'default';

  t.draw(() => {
    t.background(8, 8, 16);
    const { cols, rows } = t.grid!;
    const w = cols / 3;
    const zoneAt = Number.isFinite(t.mouse.x) ? Math.min(2, Math.floor((t.mouse.x + cols / 2) / w)) : -1;

    zones.forEach((z, i) => {
      t.push();
      t.translate(-cols / 2 + w * i + w / 2, 0);
      t.char(z.glyph);
      t.charColor(z.rgb[0], z.rgb[1], z.rgb[2]);
      t.cellColor(i === zoneAt ? 50 : 14);
      t.rect(Math.floor(w) - 1, rows - 2);
      t.printAlign('center', 'middle');
      t.charColor(255);
      t.print(z.name, 0, 0);
      t.pop();
    });

    const next = zoneAt >= 0 ? zones[zoneAt]!.name : 'default';
    if (next !== current) {
      current = next;
      t.cursor(next);
    }
    stage.say(`cursor('${current}')`);
  });

  // Hand the cursor back when the sketch goes away.
  stage.onDispose(() => (t.canvas.style.cursor = ''));

  return stage.dispose;
};

export default mount;
