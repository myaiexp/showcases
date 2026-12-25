// Light falloff: lightFalloff(constant, linear, quadratic) sets how fast a point light fades with distance
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Brightness is 1 / (constant + distance*linear + distance²*quadratic).' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));
  let linear = 0.04;
  let quadratic = 0.002;
  stage.slider('linear', { min: 0, max: 0.2, step: 0.005, value: linear, onInput: (v) => (linear = v) });
  stage.slider('quadratic', { min: 0, max: 0.02, step: 0.0005, value: quadratic, onInput: (v) => (quadratic = v) });

  t.draw(() => {
    t.background(0);
    if (stage.preview) linear = 0.02 + 0.06 * (0.5 + 0.5 * Math.sin(t.secs));
    const { cols, rows } = t.grid!;
    t.ambientLight(8);
    t.lightFalloff(1, linear, quadratic);
    // One light slides along a wall of cells: the pool of light gets tighter as the falloff rises.
    t.pointLight(255, 235, 190, Math.sin(t.secs * 0.8) * cols * 0.35, 0, rows * 0.4);
    t.char('+');
    t.charColor(255);
    t.cellColor(40, 50, 90);
    t.rect(cols, rows);
  });

  return stage.dispose;
};

export default mount;
