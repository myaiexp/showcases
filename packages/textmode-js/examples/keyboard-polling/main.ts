// Keyboard polling: isKeyPressed() inside draw() moves a glyph while the arrow keys are held
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hold the arrow keys (the page must be focused).' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let x = 0;
  let y = 0;

  // Cards have no keyboard: dispatch the same keydown/keyup events textmode listens for on window.
  if (stage.preview) {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
    let i = 0;
    stage.every(700, () => {
      const init = { key: keys[i++ % 4]!, bubbles: true };
      window.dispatchEvent(new KeyboardEvent('keydown', init));
      stage.after(500, () => window.dispatchEvent(new KeyboardEvent('keyup', init)));
    });
  }

  t.draw(() => {
    t.background(0);
    const { cols, rows } = t.grid!;
    // Polling suits held keys: the state is read every frame, not just on the transition.
    const step = 0.5;
    if (t.isKeyPressed('ArrowLeft')) x -= step;
    if (t.isKeyPressed('ArrowRight')) x += step;
    if (t.isKeyPressed('ArrowUp')) y -= step;
    if (t.isKeyPressed('ArrowDown')) y += step;
    x = Math.max(-cols / 2, Math.min(cols / 2 - 1, x));
    y = Math.max(-rows / 2, Math.min(rows / 2 - 1, y));

    t.push();
    t.translate(Math.round(x), Math.round(y));
    t.char('#');
    t.charColor(255, 255, 0);
    t.point();
    t.pop();
    stage.say(`held: ${t.pressedKeys.join(' + ') || 'nothing'}`);
  });

  return stage.dispose;
};

export default mount;
