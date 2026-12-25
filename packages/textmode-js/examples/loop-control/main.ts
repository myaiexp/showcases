// Loop control: noLoop, loop, redraw(n) and isLooping() step an animation by hand
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pause, then step the animation one or ten frames at a time.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.button('noLoop()', { onClick: () => t.noLoop() });
  stage.button('loop()', { onClick: () => t.loop() });
  stage.button('redraw()', { onClick: () => t.redraw() });
  stage.button('redraw(10)', { onClick: () => t.redraw(10) });

  t.draw(() => {
    t.background(8, 10, 20);
    const { cols, rows } = t.grid!;
    const a = t.frameCount * 0.12;
    t.char('o');
    t.charColor(255, 190, 100);
    t.push();
    t.translate(Math.cos(a) * cols * 0.3, Math.sin(a) * rows * 0.3);
    t.rect(4, 3);
    t.pop();
    stage.say(`frame ${t.frameCount}   isLooping() = ${t.isLooping()}`);
  });

  // Cards pause, step five frames, and resume on a cycle: 3 s running, then 3 s stepping.
  if (stage.preview) {
    stage.every(3000, () => {
      if (t.isLooping()) t.noLoop();
      else t.loop();
    });
    stage.every(400, () => {
      if (!t.isLooping()) t.redraw(2);
    });
  }

  return stage.dispose;
};

export default mount;
