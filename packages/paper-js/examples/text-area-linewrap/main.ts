// AreaText: justification and lineWrap (normal, balance, pretty) shape the lines of a paragraph
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT = 'Short lines of a headline can end up ragged and lopsided unless the text is balanced into evenly long lines of the same width.';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'lineWrap evens out the lines without changing their number; justification aligns them.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { AreaText, Path, Color } = paper;
    new Path.Rectangle({ point: [60, 60], size: [440, 280], radius: 12, strokeColor: new Color(1, 1, 1, 0.3), dashArray: [5, 5] });
    const text = new AreaText({ textPath: new paper.Path.Rectangle({ rectangle: [80, 80, 400, 240], insert: false }), content: TEXT, fontFamily: 'Inter', fontWeight: 600, fontSize: 30, fillColor: new Color('#9bf0d0'), justification: 'left', lineWrap: 'normal', lineHeight: 1.25 });
    const wraps = ['normal', 'balance', 'pretty'] as const;
    const justs = ['left', 'center', 'right', 'justify'] as const;
    const wrap = (v: (typeof wraps)[number]): void => void (text.lineWrap = v);
    select(stage, 'lineWrap', wraps, wrap, 'normal');
    select(stage, 'justification', justs, (v) => (text.justification = v), 'left');
    let n = 0;
    if (stage.preview) {
      stage.every(1400, () => {
        n++;
        text.lineWrap = wraps[n % 3]!;
        text.justification = justs[Math.floor(n / 3) % 4]!;
      });
    }
  });
  return stage.dispose;
};

export default mount;
