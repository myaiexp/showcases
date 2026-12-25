// Noise controls: noiseDetail(octaves, falloff) and noiseSeed() reshape the same noise field
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'More octaves add fine detail; falloff sets how much each octave contributes.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const ramp = t.createGlyphRamp(' .:-=+*#%@');
  let octaves = 4;
  let falloff = 0.5;
  const apply = (): void => t.noiseDetail(octaves, falloff);
  apply();
  stage.slider('Octaves', { min: 1, max: 8, step: 1, value: octaves, onInput: (v) => ((octaves = v), apply()) });
  stage.slider('Falloff', { min: 0.1, max: 0.9, step: 0.05, value: falloff, onInput: (v) => ((falloff = v), apply()) });
  const seeds = ['terrain', 'ocean', 'clouds'];
  stage.select('Seed', { options: seeds.map((s) => ({ value: s, label: s })), value: 'terrain', onChange: (s) => t.noiseSeed(s) });
  t.noiseSeed('terrain');
  if (stage.preview) {
    stage.every(1500, () => {
      octaves = (octaves % 6) + 1;
      apply();
    });
  }

  t.draw(() => {
    t.background(4, 8, 16);
    const { cols, rows } = t.grid!;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        // noise() mirrors negative inputs and this grid is centred on 0, so sample from x, y ≥ 0.
        const v = t.noise(100 + x * 0.09, 100 + y * 0.13, t.secs * 0.2);
        t.char(ramp.at(v));
        t.charColor(60 + v * 150, 140 + v * 90, 220);
        t.push();
        t.translate(x - cols / 2, y - rows / 2);
        t.point();
        t.pop();
      }
    }
    stage.say(`noiseDetail(${octaves}, ${falloff})`);
  });

  return stage.dispose;
};

export default mount;
