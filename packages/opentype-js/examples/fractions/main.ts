// getSingle('numr'), ('dnom') and ('frac') applied to the digits around a slash
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Digits before the slash go through numr, after it through dnom, and the slash itself through frac.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  const samples = ['1/2 3/4', '5/8 7/16', '9/10 2/3'];
  let text = samples[0]!;
  const table = (feature: string) => new Map(font.substitution.getSingle(feature).map((s) => [s.sub as number, s.by as number]));
  const numr = table('numr');
  const dnom = table('dnom');
  const frac = table('frac');

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const id = (ch: string) => font.charToGlyphIndex(ch);
    const plain = [...text].map((ch) => ({ id: id(ch), lit: false }));
    // Walk the string: digit runs followed by '/' are numerators, runs after it denominators.
    const hand: { id: number; lit: boolean }[] = [];
    const chars = [...text];
    chars.forEach((ch, i) => {
      const gid = id(ch);
      const isDigit = /\d/.test(ch);
      let j = i;
      while (j < chars.length && /\d/.test(chars[j]!)) j++;
      const prev = (() => {
        let k = i - 1;
        while (k >= 0 && /\d/.test(chars[k]!)) k--;
        return chars[k];
      })();
      if (ch === '/') hand.push({ id: frac.get(gid) ?? gid, lit: frac.has(gid) });
      else if (isDigit && chars[j] === '/') hand.push({ id: numr.get(gid) ?? gid, lit: numr.has(gid) });
      else if (isDigit && prev === '/') hand.push({ id: dnom.get(gid) ?? gid, lit: dnom.has(gid) });
      else hand.push({ id: gid, lit: false });
    });
    const size = Math.min(stage.height * 0.3, (stage.width - 30) / Math.max(font.getAdvanceWidth(text, 1), 0.1));
    const scale = size / font.unitsPerEm;
    [
      { glyphs: plain, y: stage.height * 0.36, label: 'plain' },
      { glyphs: hand, y: stage.height * 0.76, label: 'numr / frac / dnom' },
    ].forEach(({ glyphs, y, label }) => {
      let x = (stage.width - glyphs.reduce((sum, g) => sum + font.glyphs.get(g.id).advanceWidth * scale, 0)) / 2;
      for (const g of glyphs) {
        const glyph = font.glyphs.get(g.id);
        glyph.draw(c, x, y, size, { fill: g.lit ? ACCENT : INK });
        x += glyph.advanceWidth * scale;
      }
      c.fillStyle = GUIDE;
      c.font = '11px ui-monospace, monospace';
      c.textAlign = 'left';
      c.fillText(label, 10, y - size * 0.95);
    });
  };

  render();
  if (stage.preview) stage.every(1600, (i) => ((text = samples[(i + 1) % samples.length]!), render()));
  stage.text('Text', { value: text, onChange: (v) => ((text = v || '1/2'), render()) });
  return stage.dispose;
};

export default mount;
