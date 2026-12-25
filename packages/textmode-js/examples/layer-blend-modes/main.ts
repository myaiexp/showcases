// Layer blend modes: one layer composited over a gradient base with each of the fourteen modes
import { textmode, type LayerBlendMode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'blendMode() decides how the layer is combined with everything below it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  const modes: [string, LayerBlendMode][] = [
    ['NORMAL', t.BLEND_NORMAL], ['ADDITIVE', t.BLEND_ADDITIVE], ['MULTIPLY', t.BLEND_MULTIPLY],
    ['SCREEN', t.BLEND_SCREEN], ['SUBTRACT', t.BLEND_SUBTRACT], ['DARKEN', t.BLEND_DARKEN],
    ['LIGHTEN', t.BLEND_LIGHTEN], ['OVERLAY', t.BLEND_OVERLAY], ['SOFT_LIGHT', t.BLEND_SOFT_LIGHT],
    ['HARD_LIGHT', t.BLEND_HARD_LIGHT], ['COLOR_DODGE', t.BLEND_COLOR_DODGE], ['COLOR_BURN', t.BLEND_COLOR_BURN],
    ['DIFFERENCE', t.BLEND_DIFFERENCE], ['EXCLUSION', t.BLEND_EXCLUSION],
  ];
  const top = t.layers.add({ blendMode: t.BLEND_NORMAL });

  const choose = (i: number): void => {
    top.blendMode(modes[i]![1]);
    stage.say(`t.BLEND_${modes[i]![0]}`);
  };
  choose(0);
  stage.select('Blend mode', { options: modes.map(([label], i) => ({ value: i, label })), value: 0, onChange: choose });
  if (stage.preview) stage.every(1100, (i) => choose(i % modes.length));

  // The base is a colour gradient made of cell colours, so every blend has something to work on.
  t.draw(() => {
    t.background(0);
    t.char(' ');
    const { cols, rows } = t.grid!;
    for (let x = 0; x < cols; x += 2) {
      t.push();
      t.translate(x - cols / 2 + 1, 0);
      t.cellColor(40 + (x / cols) * 215, 80, 255 - (x / cols) * 215);
      t.rect(2, rows);
      t.pop();
    }
  });

  top.draw(() => {
    t.clear();
    t.char('#');
    t.charColor(255, 200, 120);
    t.cellColor(60, 140, 90);
    const r = top.grid!.rows * 0.34;
    t.translate(Math.sin(t.secs) * r * 0.8, 0);
    t.ellipse(r * 1.5, r);
  });

  return stage.dispose;
};

export default mount;
