// Moving many items: a row of circles on a sine wave driven by event.time
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Twenty-four circles, each offset in phase; position and size come from Math.sin of event.time.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const count = 24;
  const circles = Array.from({ length: count }, (_, i) => new Path.Circle({ center: [0, 0], radius: 14, applyMatrix: false, fillColor: new Color({ hue: 180 + (i / count) * 160, saturation: 0.7, brightness: 1 }) }));
  scope.view.onFrame = (event: { time: number }) => {
    circles.forEach((c, i) => {
      const phase = event.time * 2 + i * 0.35;
      c.position = new paper.Point(40 + (i / (count - 1)) * 480, 200 + Math.sin(phase) * 110);
      c.scaling = new paper.Point(1, 1).multiply(0.7 + Math.cos(phase) * 0.5);
    });
  };
  return stage.dispose;
};

export default mount;
