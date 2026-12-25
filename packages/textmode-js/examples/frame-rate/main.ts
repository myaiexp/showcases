// Frame rate: frameRate(n) sets the target and frameRate() reads the measured rate back
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The target is what you ask for; the measured rate is what the loop achieves.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.slider('Target fps', { min: 2, max: 60, step: 1, value: stage.size.frameRate, onInput: (v) => t.frameRate(v) });
  if (stage.preview) stage.every(2000, () => t.frameRate(t.targetFrameRate() === 30 ? 6 : 30));

  t.draw(() => {
    t.background(8, 12, 12);
    const { cols, rows } = t.grid!;
    // A bar that sweeps once a second shows the rate directly: few frames means big jumps.
    const x = Math.floor((t.secs % 1) * cols) - cols / 2;
    t.char('|');
    t.charColor(120, 255, 190);
    t.push();
    t.translate(x, 0);
    t.rect(1, rows * 0.8);
    t.pop();

    t.printAlign('center', 'middle');
    t.charColor(255);
    t.cellColor(0);
    t.print(`target ${t.targetFrameRate()}   measured ${(t.frameRate() as number).toFixed(1)}`, 0, 0);
  });

  return stage.dispose;
};

export default mount;
