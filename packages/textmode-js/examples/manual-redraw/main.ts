// Manual redraw: noLoop() pauses the loop, a click renders one frame
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the canvas: nothing animates until redraw() is called.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), seed: 'manual' }));
  const glyphs = ['#', '*', '+', '=', ':'];

  // Pause the automatic loop. The first frame is still drawn once.
  t.noLoop();

  t.draw(() => {
    t.background(10, 12, 20);
    const { cols, rows } = t.grid!;
    // Each redraw() paints a fresh scatter, because random() has moved on.
    for (let i = 0; i < 40; i++) {
      t.char(t.random(glyphs) ?? '#');
      t.charColor(t.random(120, 255), t.random(120, 255), t.random(120, 255));
      t.push();
      t.translate(Math.floor(t.random(-cols / 2, cols / 2)), Math.floor(t.random(-rows / 2, rows / 2)));
      t.point();
      t.pop();
    }
    stage.say(`frame ${t.frameCount}, isLooping() = ${t.isLooping()}`);
  });

  // The event-driven pattern from the docs. In a card the scripted mouse clicks the canvas.
  t.mousePressed(() => t.redraw());
  stage.ghost(t, { clickEvery: 900 });

  stage.button('Redraw once', { onClick: () => t.redraw() });
  stage.button('Redraw 5 frames', { onClick: () => t.redraw(5) });
  stage.toggle('Loop', {
    checked: false,
    onChange: (on) => (on ? t.loop() : t.noLoop()),
  });

  return stage.dispose;
};

export default mount;
