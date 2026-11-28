// Rotating vectors: Point#rotate by degrees, and angle += 90 for a perpendicular
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'A fan of copies of one vector, each rotated a step further; the white ones turn it by 90 degrees.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Point, Group, Color } = paper;

  let step = 24;
  const live = new Group();
  const center = new Point(280, 200);

  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) step = 18 + Math.sin(event.time * 0.8) * 10;
    const base = new Point({ angle: event.time * 25, length: 160 });
    live.removeChildren();
    for (let i = 0; i < 15; i++) {
      const v = base.rotate(i * step, [0, 0]);
      v.length = 160 - i * 7;
      live.addChild(new Path.Line({ from: center, to: center.add(v), strokeColor: new Color({ hue: 190 + i * 12, saturation: 0.7, brightness: 1 }), strokeWidth: 4, strokeCap: 'round' }));
      live.addChild(new Path.Circle({ center: center.add(v), radius: 6, fillColor: '#ffffff' }));
    }
    // vector.angle += 90 gives the perpendicular.
    const side = base.clone();
    side.angle += 90;
    side.length = 60;
    live.addChild(new Path.Line({ from: center, to: center.add(side), strokeColor: '#ffffff', strokeWidth: 3, dashArray: [6, 6] }));
    live.addChild(new Path.Circle({ center, radius: 8, fillColor: '#8a95a5' }));
  };
  slider(stage, 'step', 0, 60, 1, step, (v) => (step = v), (v) => `${v}°`);
  return stage.dispose;
};

export default mount;
