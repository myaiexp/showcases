// Group: clipped with a mask path shows a moving window onto spinning stripes
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The first child of a clipped group is the mask (clipMask). Turn clipped off and the mask is just another shape.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Color } = paper;

  const mask = new Path.Star({ center: [280, 200], points: 8, radius1: 90, radius2: 170 });
  const stripes = new Group();
  for (let i = -12; i < 12; i++) {
    stripes.addChild(new Path.Rectangle({ point: [-400 + i * 40 + 400, -500], size: [20, 1000], fillColor: new Color({ hue: (i + 12) * 14, saturation: 0.65, brightness: 1 }) }));
  }
  stripes.position = new paper.Point(280, 200);
  const group = new Group({ children: [mask, stripes], clipped: true });
  const outline = new Path.Star({ center: [280, 200], points: 8, radius1: 90, radius2: 170, strokeColor: new Color('white'), strokeWidth: 2 });
  scope.view.onFrame = (event: { time: number }) => {
    stripes.rotation = event.time * 20;
    mask.rotate(-0.6);
    outline.rotate(-0.6);
  };
  checkbox(stage, 'clipped', true, (v) => (group.clipped = v));
  return stage.dispose;
};

export default mount;
