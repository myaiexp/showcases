// Glyph ramp with a source range: ramp.at(value, min, max) maps -1..1 onto the ramp
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A sine wave runs from -1 to 1; narrowing the range clamps the extremes.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  // Characters run from low intensity to high.
  const ramp = t.createGlyphRamp(' .:-=+*#%@');
  let span = 1;
  stage.slider('Range ±', { min: 0.2, max: 1, step: 0.1, value: 1, onInput: (v) => (span = v) });

  t.draw(() => {
    t.background(4, 6, 12);
    const { cols, rows } = t.grid!;
    const s = stage.preview ? 0.4 + 0.6 * (Math.sin(t.secs) * 0.5 + 0.5) : span;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const wave = Math.sin(x * 0.25 + y * 0.12 - t.secs * 2);
        // The same wave is read against -s..s: values outside it are clamped to the end glyphs.
        t.char(ramp.at(wave, -s, s));
        t.charColor(90 + (wave + 1) * 70, 160 + wave * 60, 255);
        t.push();
        t.translate(x - cols / 2, y - rows / 2);
        t.point();
        t.pop();
      }
    }
    stage.say(`ramp.at(wave, -${s.toFixed(1)}, ${s.toFixed(1)}), ${ramp.length} glyphs`);
  });

  return stage.dispose;
};

export default mount;
