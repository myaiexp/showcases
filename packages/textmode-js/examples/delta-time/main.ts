// Delta time: deltaTime() makes motion speed independent of the frame rate
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Lower the frame rate: the top dot (deltaTime) keeps its pace, the bottom one (per frame) crawls.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let byTime = 0;
  let byFrame = 0;
  stage.slider('Frame rate', { min: 5, max: 60, step: 5, value: stage.size.frameRate, onInput: (v) => t.frameRate(v) });
  // Cards are capped at 30 fps; dropping to 10 shows the difference.
  if (stage.preview) stage.every(2500, () => t.frameRate(t.targetFrameRate() === 30 ? 10 : 30));

  t.draw(() => {
    t.background(8, 8, 18);
    const { cols, rows } = t.grid!;
    const speed = cols * 0.4; // cells per second
    byTime = (byTime + speed * (t.deltaTime() / 1000)) % cols;
    // One cell per frame, which is a fixed speed only at the frame rate it was tuned for.
    byFrame = (byFrame + speed / 30) % cols;

    t.char('*');
    t.charColor(120, 255, 180);
    t.push();
    t.translate(byTime - cols / 2, -rows * 0.2);
    t.rect(2, 2);
    t.pop();
    t.charColor(255, 140, 120);
    t.push();
    t.translate(byFrame - cols / 2, rows * 0.2);
    t.rect(2, 2);
    t.pop();
    stage.say(`deltaTime() = ${t.deltaTime().toFixed(1)} ms`);
  });

  return stage.dispose;
};

export default mount;
