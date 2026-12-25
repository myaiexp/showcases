// Print alignment: printAlign() decides which corner of the text sits on the print position
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The crosses are the print positions; the text hangs off each in a different way.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  t.draw(() => {
    t.background(8, 10, 20);
    const { cols, rows } = t.grid!;
    const hs = ['left', 'center', 'right'] as const;
    const vs = ['top', 'middle', 'bottom'] as const;

    for (let v = 0; v < 3; v++) {
      for (let h = 0; h < 3; h++) {
        const x = Math.round((h - 1) * cols * 0.32);
        const y = Math.round((v - 1) * rows * 0.36);
        // Mark the position itself.
        t.printAlign('center', 'middle');
        t.charColor(255, 90, 90);
        t.print('+', x, y);
        // Then align the label to it.
        t.printAlign(hs[h]!, vs[v]!);
        t.charColor(120 + h * 60, 255 - v * 50, 255);
        t.print(stage.preview ? `${hs[h]![0]}${vs[v]![0]}` : `${hs[h]}\n${vs[v]}`, x, y);
      }
    }
    // The setting is state, so put it back for anything printed later.
    t.printAlign('left', 'top');
  });

  return stage.dispose;
};

export default mount;
