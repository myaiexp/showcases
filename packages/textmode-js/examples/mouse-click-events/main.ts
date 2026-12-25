// Click events: mousePressed, mouseReleased, mouseClicked and doubleClicked fire in that order
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click, then double-click: each event type stamps its own glyph and colour.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const marks: { x: number; y: number; glyph: string; rgb: [number, number, number]; age: number }[] = [];
  const log: string[] = [];

  const stamp = (name: string, glyph: string, rgb: [number, number, number], dy: number) => (data: { position: { x: number; y: number }; button?: number }): void => {
    if (!Number.isFinite(data.position.x)) return;
    marks.push({ x: data.position.x, y: data.position.y + dy, glyph, rgb, age: 0 });
    log.unshift(name);
    log.length = Math.min(log.length, 6);
  };
  t.mousePressed(stamp('mousePressed', 'v', [255, 120, 120], -2));
  t.mouseReleased(stamp('mouseReleased', '^', [120, 255, 160], 2));
  t.mouseClicked(stamp('mouseClicked', 'O', [120, 180, 255], 0));
  t.doubleClicked(stamp('doubleClicked', '#', [255, 210, 90], 0));

  // Cards: the scripted mouse clicks every 1.2 s, and every other beat we add a dblclick at the centre.
  stage.ghost(t, { clickEvery: 1200 });
  if (stage.preview) {
    stage.every(2400, () => {
      const r = t.canvas.getBoundingClientRect();
      t.canvas.dispatchEvent(new MouseEvent('dblclick', { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: false }));
    });
  }

  t.draw(() => {
    t.background(8, 8, 18);
    for (let i = marks.length - 1; i >= 0; i--) {
      const m = marks[i]!;
      if (++m.age > 90) {
        marks.splice(i, 1);
        continue;
      }
      const f = 1 - m.age / 90;
      t.char(m.glyph);
      t.charColor(m.rgb[0] * f, m.rgb[1] * f, m.rgb[2] * f);
      t.push();
      t.translate(m.x, m.y);
      t.point();
      t.pop();
    }
    t.printAlign('left', 'top');
    t.charColor(160, 180, 220);
    log.forEach((name, i) => t.print(name, -t.grid!.cols / 2 + 1, -t.grid!.rows / 2 + 1 + i));
  });

  return stage.dispose;
};

export default mount;
