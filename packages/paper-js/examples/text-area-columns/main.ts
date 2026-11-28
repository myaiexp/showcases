// AreaText: text flows through columns, with a gutter, an inset and vertical alignment
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { loadFonts } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const TEXT =
  'A path is a list of segments, and a segment is a point with two handles. Between two segments the handles shape a Bézier curve. Close the path and it holds an area that can be filled, clipped, offset or combined with others. Everything else in the scene graph is built from items like this one, grouped and transformed as you please.';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'new AreaText(rectangle) with columns, gutter, inset and verticalAlign.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  await loadFonts();
  if (stage.disposed) return stage.dispose;
  stage.run(() => {
    const { AreaText, Path, Color } = paper;
    const frame = new Path.Rectangle({ point: [40, 40], size: [480, 320], radius: 10, strokeColor: new Color(1, 1, 1, 0.4) });
    const text = new AreaText({ textPath: new paper.Path.Rectangle({ rectangle: frame.bounds, insert: false }), content: TEXT, fontFamily: 'Lora', fontSize: 19, fillColor: new Color('#e8ecf5'), columns: 2, gutter: 24, inset: 16, justification: 'left' });
    slider(stage, 'columns', 1, 4, 1, 2, (v) => (text.columns = v));
    slider(stage, 'gutter', 0, 60, 2, 24, (v) => (text.gutter = v));
    slider(stage, 'inset', 0, 50, 2, 16, (v) => (text.inset = v));
    select(stage, 'verticalAlign', ['top', 'center', 'bottom'] as const, (v) => (text.verticalAlign = v), 'top');
    let n = 0;
    if (stage.preview) stage.every(1600, () => (text.columns = [2, 3, 1][n++ % 3]!));
  });
  return stage.dispose;
};

export default mount;
