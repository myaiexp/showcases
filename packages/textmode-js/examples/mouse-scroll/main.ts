// Wheel: mouseScrolled() reports a delta, which here pans a band of glyphs up and down
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Scroll the mouse wheel over the canvas.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let offset = 0;

  // data.delta carries the wheel movement; its sign is the direction.
  t.mouseScrolled((data) => {
    offset += (data.delta?.y ?? 0) * 0.02;
    data.originalEvent.preventDefault();
  });

  // Cards have no wheel: send the canvas a few wheel events from a timer.
  if (stage.preview) {
    stage.every(60, () => {
      const dir = Math.floor(t.secs / 2) % 2 ? -1 : 1;
      t.canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: 40 * dir, bubbles: false, cancelable: true }));
    });
  }

  t.draw(() => {
    t.background(6, 8, 14);
    const { cols, rows } = t.grid!;
    const chars = '0123456789ABCDEF';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x += 2) {
        const row = Math.floor(y + offset);
        t.char(chars[(((row * 7 + x) % 16) + 16) % 16]!);
        const f = 1 - Math.abs(y - rows / 2) / (rows / 2);
        t.charColor(60 + 150 * f, 120 + 120 * f, 255);
        t.push();
        t.translate(x - cols / 2, y - rows / 2);
        t.point();
        t.pop();
      }
    }
    stage.say(`scroll offset ${offset.toFixed(1)}`);
  });

  return stage.dispose;
};

export default mount;
