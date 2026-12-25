// Glitch and film grain: a signal-fault filter and an animated grain overlay
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'glitch takes a single amount; filmGrain has intensity, size, speed and time.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), plugins: [FiltersPlugin] }));

  let glitch = 0.5;
  let grain = 0.3;
  let size = 2;
  stage.slider('glitch amount', { min: 0, max: 1, step: 0.05, value: glitch, onInput: (v) => (glitch = v) });
  stage.slider('grain intensity', { min: 0, max: 1, step: 0.05, value: grain, onInput: (v) => (grain = v) });
  stage.slider('grain size', { min: 1, max: 6, step: 0.5, value: size, onInput: (v) => (size = v) });

  // A colourful moving scene for the filter to work on.
  const scene = (): void => {
    t.background(12, 16, 40);
    const { cols, rows } = t.grid!;
    t.char("#");
    t.charColor(255, 210, 120);
    t.cellColor(90, 30, 60);
    t.rect(cols * 0.5, rows * 0.4);
    for (let i = 0; i < 3; i++) {
      const a = t.secs * (0.8 + i * 0.3) + i * 2.1;
      t.push();
      t.translate(Math.cos(a) * cols * 0.28, Math.sin(a) * rows * 0.3);
      t.char("@*o"[i]!);
      t.charColor([90, 255, 160][(i + 1) % 3]!, [255, 120, 200][i]!, [255, 90, 120][(i + 2) % 3]!);
      t.cellColor(10, 40 + i * 30, 90);
      t.ellipse(rows * 0.22, rows * 0.22);
      t.pop();
    }
  };

  t.draw(() => {
    scene();
    if (stage.preview) glitch = Math.max(0, Math.sin(t.secs * 1.8)) * 0.8;
    t.filter('glitch', glitch);
    t.filter('filmGrain', { intensity: grain, size, speed: 1, time: t.secs });
  });

  return stage.dispose;
};

export default mount;
