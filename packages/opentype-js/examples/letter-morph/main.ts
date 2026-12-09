// Digits melting into each other: two outlines resampled and blended
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';
import { pair, shape, tracePair } from './morph.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440, hint: 'Each glyph outline comes from Glyph.getPath; morph.ts resamples its contours so two glyphs can be blended.' });
  const font = opentype.parse(await fontFile('Abril Fatface'));
  let sequence = '0123456789';

  // The outline of one character, centred in the pane, as pixel-space commands.
  function outline(ch: string) {
    const glyph = font.charToGlyph(ch);
    const size = stage.height * 0.8;
    const x = (stage.width - (glyph.advanceWidth * size) / font.unitsPerEm) / 2;
    const y = stage.height / 2 + (size * (font.ascender + font.descender)) / font.unitsPerEm / 2 - size * 0.06;
    return shape(glyph.getPath(x, y, size).commands);
  }

  let i = 0;
  let [from, to] = pair(outline(sequence[0]!), outline(sequence[1 % sequence.length]!));
  let t0 = 0;

  stage.frame((t) => {
    const c = stage.ctx;
    // 0.7 s still, 1.1 s morph, per step.
    let k = (t - t0) / 1800;
    if (k >= 1) {
      i = (i + 1) % sequence.length;
      [from, to] = pair(outline(sequence[i]!), outline(sequence[(i + 1) % sequence.length]!));
      t0 = t;
      k = 0;
    }
    const m = Math.max(0, (k - 0.39) / 0.61);
    const ease = m < 0.5 ? 4 * m * m * m : 1 - (-2 * m + 2) ** 3 / 2;
    stage.clear();
    tracePair(c, from, to, ease);
    c.fillStyle = m > 0 && m < 1 ? ACCENT : INK;
    c.fill();
  });

  stage.text('Characters', {
    value: sequence,
    onChange: (v) => {
      if ([...v].length < 2) return;
      sequence = v;
      i = 0;
      [from, to] = pair(outline(sequence[0]!), outline(sequence[1]!));
    },
  });
  return stage.dispose;
};

export default mount;
