// Stroke caps: butt, round and square on the same thick line (thin white line is the path)
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'strokeCap decides how an open path ends: flat at the point, rounded, or squared past it.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path } = paper;

  const caps = ['butt', 'round', 'square'] as const;
  const colors = ['#5ad1ff', '#ff6fb5', '#ffc857'];
  const lines = caps.map((cap, i) => {
    const y = 90 + i * 110;
    const thick = new Path({ segments: [[120, y], [440, y]], strokeColor: colors[i], strokeWidth: 52, strokeCap: cap });
    // A hairline over the same path shows where the segments really are.
    new Path({ segments: [[120, y], [440, y]], strokeColor: '#ffffff', strokeWidth: 3 });
    return thick;
  });

  scope.view.onFrame = (event: { time: number }) => {
    lines.forEach((line, i) => {
      line.strokeWidth = 40 + Math.sin(event.time * 1.5 + i) * 14;
    });
  };
  return stage.dispose;
};

export default mount;
