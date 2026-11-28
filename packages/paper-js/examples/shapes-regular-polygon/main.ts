// Path.RegularPolygon: a triangle to a decagon from center, sides and radius
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'More sides at the same radius approach a circle.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Color } = paper;

  let sides = 3;
  let auto = true;
  const live = new Group();
  const draw = (angle: number): void => {
    live.removeChildren();
    live.addChild(new Path.Circle({ center: [280, 200], radius: 150, strokeColor: '#2f3a4a', strokeWidth: 2, dashArray: [4, 8] }));
    const polygon = new Path.RegularPolygon({ center: [280, 200], sides, radius: 150, fillColor: new Color({ hue: sides * 36, saturation: 0.55, brightness: 1 }), strokeColor: '#ffffff', strokeWidth: 4, strokeJoin: 'round' });
    polygon.rotate(angle);
    live.addChild(polygon);
  };

  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (auto) sides = 3 + (Math.floor(event.time * 0.7) % 8);
    draw(event.time * 12);
  };
  slider(stage, 'sides', 3, 12, 1, sides, (v) => {
    auto = false;
    sides = v;
  });
  return stage.dispose;
};

export default mount;
