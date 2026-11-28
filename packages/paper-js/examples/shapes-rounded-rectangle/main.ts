// Path.Rectangle with a radius: one number for round corners, a Size for elliptical ones
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Left: radius as a number. Right: radius as a Size, so corners are ellipses.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Size, Rectangle } = paper;

  let radius = 30;
  const live = new Group();
  scope.view.onFrame = (event: { time: number }) => {
    if (stage.preview) radius = 38 + Math.sin(event.time * 1.4) * 36;
    live.removeChildren();
    live.addChildren([
      new Path.Rectangle({ rectangle: new Rectangle([40, 90], [210, 220]), radius, fillColor: '#5ad1ff' }),
      new Path.Rectangle({ rectangle: new Rectangle([310, 90], [210, 220]), radius: new Size(radius * 1.8, radius * 0.6), fillColor: '#ff6fb5' }),
    ]);
  };
  slider(stage, 'radius', 0, 105, 1, radius, (v) => (radius = v));
  return stage.dispose;
};

export default mount;
