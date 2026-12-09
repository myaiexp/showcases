// A word whose letters swell and thin in a wave, each drawn at its own weight on Changa's wght axis
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each letter gets its own wght value, so one word holds the whole weight range.' });
  const font = opentype.parse(await fontFile('Changa Variable'));
  const variation = font.variation!;

  // The weight axis: 200 (ExtraLight) to 800 (ExtraBold).
  const wght = variation.fvar()!.axes.find((a) => a.tag === 'wght')!;
  const mid = (wght.minValue + wght.maxValue) / 2;
  const amp = (wght.maxValue - wght.minValue) / 2;

  let text = 'VARIABLE';
  let speed = 1;
  const size = stage.preview ? 54 : 120;
  const scale = size / font.unitsPerEm;
  const baseline = stage.height / 2 + size * 0.32;

  stage.frame((t) => {
    stage.clear();
    const glyphs = font.stringToGlyphs(text);
    const weights = glyphs.map((_, i) => mid + amp * Math.sin((t / 600) * speed - i * 0.7));

    // getTransform applies the axis values (gvar outlines, HVAR advance) and returns the glyph at
    // that weight, so a first pass measures the word as it will be drawn, and centres it.
    const advances = glyphs.map((g, i) => variation.getTransform(g, { wght: weights[i]! }).advanceWidth * scale);
    let x = (stage.width - advances.reduce((a, b) => a + b, 0)) / 2;

    glyphs.forEach((glyph, i) => {
      const w = weights[i]!;
      // Heavier letters lean toward the accent colour.
      const fill = (w - wght.minValue) / (wght.maxValue - wght.minValue) > 0.75 ? ACCENT : INK;
      glyph.getPath(x, baseline, size, { variation: { wght: w }, fill }, font).draw(stage.ctx);
      x += advances[i]!;
    });
  });

  stage.text('Text', { value: text, onChange: (v) => (text = v || ' ') });
  stage.slider('Speed', { min: 0.2, max: 3, step: 0.1, value: speed, onInput: (v) => (speed = v) });
  return stage.dispose;
};

export default mount;
