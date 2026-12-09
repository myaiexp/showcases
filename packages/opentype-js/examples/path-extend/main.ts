// path.extend(other) appends commands: three shapes become one Path
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Merged: one Path, one fill. Separate: the three source paths, each with its own colour.' });
  const font = opentype.parse(await fontFile('Abril Fatface'));
  let text = 'Extend';
  let merged = true;

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.height * 0.4, (stage.width - 80) / Math.max(font.getAdvanceWidth(text, 1), 0.1));
    const w = font.getAdvanceWidth(text, size);
    const x = (stage.width - w) / 2 - 20;
    const y = stage.height / 2 + size * 0.15;
    const word = font.getPath(text, x, y, size);

    const wave = new opentype.Path();
    const amp = size * 0.06;
    const base = y + size * 0.22;
    wave.moveTo(x, base);
    for (let i = 0; i < 6; i++) {
      const x0 = x + (w / 6) * i;
      wave.quadTo(x0 + w / 12, base + (i % 2 ? amp : -amp) * 2 * Math.sin(t / 500), x0 + w / 6, base);
    }
    wave.lineTo(x + w, base + 5);
    wave.lineTo(x, base + 5);
    wave.close();

    // A five-point star made of lineTo commands, turning slowly.
    const star = new opentype.Path();
    const r = size * 0.32;
    const cx = x + w + size * 0.45;
    const cy = y - size * 0.3;
    for (let i = 0; i < 10; i++) {
      const a = t / 1500 + (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      if (i === 0) star.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      else star.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    star.close();

    if (merged) {
      const all = new opentype.Path();
      all.extend(word);
      all.extend(wave);
      all.extend(star);
      all.fill = ACCENT;
      all.draw(c);
      c.fillStyle = INK;
      c.textAlign = 'center';
      c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
      c.fillText(`${word.commands.length} + ${wave.commands.length} + ${star.commands.length} = ${all.commands.length} commands`, stage.width / 2, stage.height - 12);
    } else {
      word.fill = INK;
      wave.fill = GUIDE;
      star.fill = ACCENT;
      for (const p of [word, wave, star]) p.draw(c);
    }
  });

  if (stage.preview) stage.every(2000, (i) => (merged = i % 2 === 1));
  stage.text('Text', { value: text, onChange: (v) => (text = v || ' ') });
  stage.toggle('Merged', { checked: merged, onChange: (v) => (merged = v) });
  return stage.dispose;
};

export default mount;
