// Arabic shaped by opentype.js: each letter takes its joining form, read right to left
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const FORMS: Record<string, string> = { init: 'initial', medi: 'medial', fina: 'final' };

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, {
    height: 420,
    hint: 'The arab script features (init, medi, fina, rlig) are on by default; the highlight walks the glyphs in reading order, right to left.',
  });
  const font = opentype.parse(await fontFile('Scheherazade'));
  let phrases = ['مرحبا بالعالم', 'خط عربي جميل', 'كتابة متصلة'];
  let p = 0;
  let step = 0;

  stage.frame(() => {
    const c = stage.ctx;
    const text = phrases[p % phrases.length]!;
    stage.clear();
    const size = Math.min(stage.height * 0.42, (stage.width * 0.86) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const y = stage.height * 0.52;

    // stringToGlyphs shapes the text: glyphs come back in drawing order (left to right), each
    // already swapped for its initial, medial or final form. getPaths draws them in that order.
    const glyphs = font.stringToGlyphs(text);
    const paths = font.getPaths(text, x, y, size);
    const current = glyphs.length - 1 - (step % glyphs.length);
    paths.forEach((path, i) => {
      path.fill = i === current ? ACCENT : INK;
      path.draw(c);
    });

    // The highlighted glyph's name tells which form the shaper picked.
    const name = glyphs[current]?.name ?? '';
    const form = Object.keys(FORMS).find((f) => name.split('.').includes(f));
    c.textAlign = 'center';
    c.fillStyle = GUIDE;
    c.font = `${stage.preview ? 12 : 15}px system-ui, sans-serif`;
    c.fillText(`${form ? FORMS[form] : 'isolated'} form · ${name}`, stage.width / 2, stage.height * (stage.preview ? 0.9 : 0.82));
    c.textAlign = 'start';
  });

  stage.every(stage.preview ? 450 : 700, () => {
    step++;
    const n = font.stringToGlyphs(phrases[p % phrases.length]!).length;
    if (step % n === 0) p++;
  });
  stage.text('Arabic text', {
    value: phrases.join(' / '),
    on: 'enter',
    onChange: (v) => {
      const list = v.split('/').map((s) => s.trim()).filter(Boolean);
      if (list.length) phrases = list;
      p = 0;
      step = 0;
    },
  });
  return stage.dispose;
};

export default mount;
