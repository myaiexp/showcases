// Stroke joins: miter, round and bevel on a sharp corner, plus miterLimit
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The miter join is cut to a bevel once the point gets longer than miterLimit allows.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path } = paper;

  const joins = ['miter', 'round', 'bevel'] as const;
  const colors = ['#5ad1ff', '#ff6fb5', '#ffc857'];
  let miterLimit = 10;
  const shapes = joins.map((join, i) => {
    const x = 30 + i * 180;
    const thick = new Path({ segments: [[x, 330], [x + 60, 90], [x + 120, 330]], strokeColor: colors[i], strokeWidth: 36, strokeJoin: join, strokeCap: 'butt', miterLimit });
    const thin = new Path({ segments: thick.segments.map((s) => s.point), strokeColor: '#ffffff', strokeWidth: 3 });
    return { thick, thin };
  });

  scope.view.onFrame = (event: { time: number }) => {
    // The corner angle opens and closes; limit 10 keeps sharp miters, 1 turns them to bevels.
    if (stage.preview) miterLimit = 1 + (Math.sin(event.time * 0.9) + 1) * 4;
    shapes.forEach(({ thick, thin }, i) => {
      const x = 30 + i * 180;
      const spread = 26 + (Math.sin(event.time * 1.1) + 1) * 34;
      for (const p of [thick, thin]) {
        p.segments[0]!.point = new paper.Point(x + 60 - spread, 330);
        p.segments[2]!.point = new paper.Point(x + 60 + spread, 330);
      }
      thick.miterLimit = miterLimit;
    });
  };
  slider(stage, 'miterLimit', 1, 10, 0.5, miterLimit, (v) => (miterLimit = v));
  return stage.dispose;
};

export default mount;
