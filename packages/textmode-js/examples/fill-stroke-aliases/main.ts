// p5-style aliases: fill() sets the cell colour, stroke() the glyph colour, background() floods
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'background(), fill() and stroke() are the familiar names for the same state.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let trails = false;
  stage.toggle('No clear (trails)', { checked: false, onChange: (v) => (trails = v) });

  t.draw(() => {
    const { cols, rows } = t.grid!;
    // background() fills the whole layer. Skipping it (and clear()) lets frames pile up.
    if (!trails) t.background(12, 10, 24);
    else if (t.frameCount % 240 === 0) t.clear();

    t.char('o');
    t.fill(20, 30, 70);
    t.stroke(255, 200, 110);
    const a = t.secs * 1.5;
    t.push();
    t.translate(Math.cos(a) * cols * 0.3, Math.sin(a * 1.3) * rows * 0.3);
    t.rect(6, 4);
    t.pop();

    // Reading the state back: fill() and stroke() with no arguments return a TextmodeColor.
    const f = t.fill();
    const s = t.stroke();
    stage.say(`fill() = rgb(${f.rgb.join(', ')})   stroke() = rgb(${s.rgb.join(', ')})`);
  });

  return stage.dispose;
};

export default mount;
