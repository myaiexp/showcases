// Noise weather map: 3D noise drifting across the grid, as glyphs from a ramp and a radar colour scale
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each cell samples noise(x, y, time): its glyph and its colour come from the same value.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12), seed: 'front-7' }));

  // Low to high intensity: light punctuation first, dense glyphs last.
  const ramp = t.createGlyphRamp(' .,:;irsXA253hMHGS#9B&@');
  let octaves = 4;
  let wind = 1;

  t.setup(() => {
    t.noiseSeed('front-7');
    t.noiseDetail(octaves, 0.5);
  });

  t.draw(() => {
    t.background(4, 6, 14);
    const { cols, rows } = t.grid!;
    // Hue runs from blue (calm) through green and yellow to red (storm), like a radar map.
    t.colorMode('hsb', 360, 100, 100);
    const drift = t.secs * 0.6 * wind;

    for (let y = -Math.floor(rows / 2); y <= rows / 2; y++) {
      for (let x = -Math.floor(cols / 2); x <= cols / 2; x++) {
        // Cells are taller than wide, so y is sampled faster to keep the blobs round.
        // noise() mirrors negative inputs and this grid is centred on 0, so sample from x, y ≥ 0.
        const v = t.noise(100 + x * 0.06 + drift, 100 + y * 0.1, t.secs * 0.15);
        const storm = t.constrain(t.map(v, 0.3, 0.75, 0, 1), 0, 1);
        if (storm <= 0) continue;
        t.char(ramp.at(storm));
        t.charColor(220 - storm * 220, 80, 40 + storm * 60);
        t.cellColor(220 - storm * 220, 90, storm * 25);
        t.push();
        t.translate(x, y);
        t.point();
        t.pop();
      }
    }
    t.colorMode('rgb');
  });

  stage.slider('Octaves', {
    min: 1,
    max: 8,
    step: 1,
    value: octaves,
    onInput: (v) => {
      octaves = v;
      t.noiseDetail(octaves, 0.5);
    },
  });
  stage.slider('Wind', { min: 0, max: 4, step: 0.1, value: wind, onInput: (v) => (wind = v) });
  stage.button('New seed', { onClick: () => t.noiseSeed(Math.random()) });

  return stage.dispose;
};

export default mount;
