// Frame count: frameCount drives the spin and can be assigned to jump the animation
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Assigning t.frameCount restarts or seeks the animation.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.button('Restart (frameCount = 0)', { onClick: () => (t.frameCount = 0) });
  stage.button('Jump +90', { onClick: () => (t.frameCount += 90) });

  t.draw(() => {
    t.background(10, 8, 20);
    const { cols, rows } = t.grid!;
    t.char('#');
    t.charColor(255, 170, 90);
    t.rotateZ(t.frameCount * 2);
    t.rect(Math.floor(Math.min(cols * 0.45, rows * 0.9)), Math.floor(Math.min(cols * 0.2, rows * 0.4)));
    // In a card, loop the counter by hand every 240 frames to show it can be set.
    if (stage.preview && t.frameCount % 240 === 239) t.frameCount = 0;
    stage.say(`frameCount ${t.frameCount}  ->  ${(t.frameCount * 2) % 360}°`);
  });

  return stage.dispose;
};

export default mount;
