// Gaussian scatter: randomGaussian(mean, sd) clusters points around a centre, unlike random()
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: random() spreads evenly. Right: randomGaussian() piles up at the middle.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), seed: 'gauss' }));
  let sd = 0.12;
  stage.slider('Standard deviation', { min: 0.04, max: 0.25, step: 0.01, value: sd, onInput: (v) => (sd = v) });
  const pts: { u: number; v: number; g: number; h: number }[] = [];

  t.draw(() => {
    t.background(6, 8, 14);
    const { cols, rows } = t.grid!;
    const spread = stage.preview ? 0.06 + 0.08 * (Math.sin(t.secs) * 0.5 + 0.5) : sd;
    // Add a few points a frame and keep the newest 300.
    for (let i = 0; i < 6; i++) {
      pts.push({ u: t.random(-0.5, 0.5), v: t.random(-0.5, 0.5), g: t.randomGaussian(0, spread), h: t.randomGaussian(0, spread) });
    }
    pts.splice(0, Math.max(0, pts.length - 300));

    for (const p of pts) {
      const b = t.randomGaussian(190, 32);
      t.char('*');
      t.charColor(b, b, 255);
      t.push();
      t.translate(-cols * 0.25 + p.u * cols * 0.4, p.v * rows * 0.8);
      t.point();
      t.pop();
      t.charColor(255, b, 120);
      t.push();
      t.translate(cols * 0.25 + p.g * cols * 0.45, p.h * rows * 0.8);
      t.point();
      t.pop();
    }
  });

  return stage.dispose;
};

export default mount;
