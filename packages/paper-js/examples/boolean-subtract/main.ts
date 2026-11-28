// Boolean: PathItem#subtract cuts a moving circle and star out of a rounded plate
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'plate.subtract([circle, star]) keeps what the cutters do not cover.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const plate = new Path.Rectangle({ center: [280, 200], size: [420, 270], radius: 30 });
  const circle = new Path.Circle({ center: [280, 200], radius: 62 });
  const star = new Path.Star({ center: [280, 200], points: 6, radius1: 30, radius2: 70 });
  for (const p of [plate, circle, star]) {
    p.strokeColor = new Color(1, 1, 1, 0.35);
    p.dashArray = [4, 5];
  }
  let showCutters = true;
  let result: paper.PathItem | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    circle.position = new Point(280 + Math.cos(t * 0.8) * 130, 200 + Math.sin(t * 1.1) * 60);
    star.rotation = -t * 40;
    star.position = new Point(280 + Math.cos(t * 0.6 + 2) * 150, 200 + Math.sin(t * 0.9 + 1) * 70);
    circle.visible = star.visible = showCutters;
    result?.remove();
    result = plate.subtract([circle, star]);
    result.fillColor = new Color({ hue: 330 + Math.sin(t * 0.5) * 30, saturation: 0.6, brightness: 1 });
    result.sendToBack();
  };
  checkbox(stage, 'show cutters', true, (v) => (showCutters = v));
  return stage.dispose;
};

export default mount;
