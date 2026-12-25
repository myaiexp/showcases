// Drag trail: mouseDragged() leaves fading stars where the pointer moved with a button held
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press and drag over the canvas.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const trail: { x: number; y: number; age: number }[] = [];
  // In a card the scripted mouse holds the button down while it moves in a figure of eight.
  stage.ghost(t, { drag: true });

  // The callback receives position (grid cells) and previousPosition.
  t.mouseDragged((data) => {
    if (!Number.isFinite(data.position.x) || !Number.isFinite(data.position.y)) return;
    trail.push({ x: data.position.x, y: data.position.y, age: 0 });
  });

  t.draw(() => {
    t.background(0);
    for (let i = trail.length - 1; i >= 0; i--) {
      const p = trail[i]!;
      p.age++;
      if (p.age > 20) {
        trail.splice(i, 1);
        continue;
      }
      const brightness = Math.round(255 * (1 - p.age / 20));
      t.push();
      t.translate(p.x, p.y);
      t.char('*');
      t.charColor(brightness, brightness, 255);
      t.point();
      t.pop();
    }
  });

  return stage.dispose;
};

export default mount;
