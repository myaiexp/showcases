// Noise to glyphs: a 3D noise field turned into characters and colours with a glyph ramp
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const ramps = {
  fine: ' .,:;irsXA253hMHGS#9B&@',
  sparse: ' .:*#',
  binary: ' 01',
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The noise field is the same; only the ramp decides the glyphs.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let ramp = t.createGlyphRamp(ramps.fine);
  stage.select<keyof typeof ramps>('Ramp', {
    options: (Object.keys(ramps) as (keyof typeof ramps)[]).map((k) => ({ value: k, label: k })),
    value: 'fine',
    onChange: (k) => (ramp = t.createGlyphRamp(ramps[k])),
  });

  t.draw(() => {
    t.background(4, 6, 14);
    const { cols, rows } = t.grid!;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        // The third noise coordinate is time, so the field drifts.
        // noise() mirrors negative inputs and this grid is centred on 0, so sample from x, y ≥ 0.
        const v = t.noise(100 + x * 0.07, 100 + y * 0.1, t.secs * 0.18);
        t.char(ramp.at(v));
        t.charColor(90 + v * 140, 150 + v * 80, 255);
        t.push();
        t.translate(x - cols / 2, y - rows / 2);
        t.point();
        t.pop();
      }
    }
  });

  return stage.dispose;
};

export default mount;
