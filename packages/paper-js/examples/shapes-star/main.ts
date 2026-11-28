// Path.Star: points, radius1 and radius2 shape the star; sliders in the full view
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'radius1 is the outer radius, radius2 the inner one; points sets how many spikes.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group, Color } = paper;

  const opts = { points: 6, radius1: 150, radius2: 60 };
  let auto = true;
  const live = new Group();

  scope.view.onFrame = (event: { time: number }) => {
    if (auto) {
      opts.radius2 = 60 + Math.sin(event.time * 1.3) * 45;
      opts.points = 4 + (Math.floor(event.time / 2.5) % 7);
    }
    live.removeChildren();
    const star = new Path.Star({ center: [280, 200], points: opts.points, radius1: opts.radius1, radius2: opts.radius2, fillColor: new Color({ hue: 30 + opts.points * 25, saturation: 0.7, brightness: 1 }), strokeColor: '#ffffff', strokeWidth: 4, strokeJoin: 'round' });
    star.rotate(event.time * 14);
    live.addChild(star);
  };
  const off = (): void => {
    auto = false;
  };
  slider(stage, 'points', 3, 14, 1, opts.points, (v) => { off(); opts.points = v; });
  slider(stage, 'radius1', 80, 190, 1, opts.radius1, (v) => { off(); opts.radius1 = v; });
  slider(stage, 'radius2', 10, 150, 1, opts.radius2, (v) => { off(); opts.radius2 = v; });
  return stage.dispose;
};

export default mount;
