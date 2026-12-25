// Glyph transforms: charRotation, flipX, flipY and invert change how later glyphs render
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each row draws the same arrow with one extra glyph setting.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const on = { rot: true, fx: true, fy: true, inv: true };
  stage.toggle('charRotation', { checked: true, onChange: (v) => (on.rot = v) });
  stage.toggle('flipX', { checked: true, onChange: (v) => (on.fx = v) });
  stage.toggle('flipY', { checked: true, onChange: (v) => (on.fy = v) });
  stage.toggle('invert', { checked: true, onChange: (v) => (on.inv = v) });

  t.draw(() => {
    t.background(10, 10, 20);
    const { cols, rows } = t.grid!;
    const rowLabels = ['plain', 'charRotation', 'flipX', 'flipY', 'invert'];
    for (let r = 0; r < 5; r++) {
      const y = (r - 2) * Math.max(2, Math.floor(rows / 6));
      for (let i = 0; i < cols * 0.5; i += 2) {
        const x = i - cols * 0.4;
        // Glyph state is sticky, so each cell sets everything it cares about, in full.
        t.char('>');
        t.charColor(255, 200, 100);
        t.cellColor(20, 30, 60);
        t.charRotation(r === 1 && on.rot ? t.frameCount * 4 + i * 20 : 0);
        t.flipX(r === 2 && on.fx && (t.frameCount + i * 6) % 60 < 30);
        t.flipY(r === 3 && on.fy && (t.frameCount + i * 6) % 60 < 30);
        t.invert(r === 4 && on.inv && (t.frameCount + i * 6) % 60 < 30);
        t.push();
        t.translate(x, y);
        t.point();
        t.pop();
      }
      t.charRotation(0);
      t.flipX(false);
      t.flipY(false);
      t.invert(false);
      t.printAlign('left', 'middle');
      t.charColor(150, 170, 210);
      t.cellColor(10, 10, 20);
      t.print(rowLabels[r]!, cols * 0.15, y);
    }
  });

  return stage.dispose;
};

export default mount;
