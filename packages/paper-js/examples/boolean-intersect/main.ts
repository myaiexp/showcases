// Boolean: PathItem#intersect keeps the overlap, with the trace option as a switch
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [560, 400],
    hint: 'options.trace: true treats both shapes as areas; false only splits the first path where the second crosses it.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const star = new Path.Star({ center: [280, 200], points: 8, radius1: 90, radius2: 150 });
  const disc = new Path.Circle({ center: [280, 200], radius: 105 });
  for (const p of [star, disc]) {
    p.strokeColor = new Color(1, 1, 1, 0.5);
    p.dashArray = [5, 5];
  }
  let trace = true;
  let result: paper.PathItem | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    star.rotation = t * 18;
    disc.position = new Point(280 + Math.cos(t) * 70, 200 + Math.sin(t * 1.4) * 45);
    result?.remove();
    result = star.intersect(disc, { trace });
    result.fillColor = new Color({ hue: 40 + Math.sin(t) * 25, saturation: 0.75, brightness: 1, alpha: 0.9 });
    result.strokeColor = new Color('white');
    result.strokeWidth = 2;
  };
  checkbox(stage, 'trace', true, (v) => (trace = v));
  return stage.dispose;
};

export default mount;
