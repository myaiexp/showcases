// Boolean: PathItem#unite merges a circle, a rectangle and a star into one outline
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'circle.unite([rectangle, star]) returns one path; the sources stay as dashed outlines.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const circle = new Path.Circle({ center: [280, 200], radius: 80 });
  const rect = new Path.Rectangle({ center: [280, 200], size: [150, 90], radius: 16 });
  const star = new Path.Star({ center: [280, 200], points: 5, radius1: 34, radius2: 96 });
  for (const p of [circle, rect, star]) {
    p.strokeColor = new Color(1, 1, 1, 0.55);
    p.dashArray = [5, 5];
  }

  let result: paper.PathItem | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    rect.position = new paper.Point(280 + Math.cos(t * 0.9) * 120, 200 + Math.sin(t * 1.3) * 50);
    star.rotation = t * 25;
    star.position = new paper.Point(280 + Math.cos(t * 0.7 + 3) * 100, 200 + Math.sin(t * 0.5) * 90);
    result?.remove();
    result = circle.unite([rect, star]);
    result.fillColor = new Color({ hue: 170 + Math.sin(t) * 40, saturation: 0.65, brightness: 1, alpha: 0.9 });
    result.strokeColor = new Color('white');
    result.strokeWidth = 2;
    result.sendToBack();
  };
  return stage.dispose;
};

export default mount;
