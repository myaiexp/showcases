// Boolean: PathItem#exclude keeps what only one of two circles covers, as a compound path
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'a.exclude(b) returns the symmetric difference: the overlap becomes a hole.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const a = new Path.Circle({ center: [230, 200], radius: 105 });
  const b = new Path.Circle({ center: [330, 200], radius: 105 });
  for (const p of [a, b]) {
    p.strokeColor = new Color(1, 1, 1, 0.4);
    p.dashArray = [4, 5];
  }
  let result: paper.PathItem | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    a.position = new Point(280 - 55 - Math.sin(t) * 45, 200 + Math.cos(t * 0.7) * 20);
    b.position = new Point(280 + 55 + Math.sin(t) * 45, 200 - Math.cos(t * 0.7) * 20);
    a.scale(1 + Math.sin(t * 2) * 0.002);
    result?.remove();
    result = a.exclude(b);
    result.fillColor = new Color({ hue: 270 + Math.sin(t * 0.6) * 40, saturation: 0.6, brightness: 1 });
    result.sendToBack();
  };
  return stage.dispose;
};

export default mount;
