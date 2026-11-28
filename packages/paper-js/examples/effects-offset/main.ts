// Effects: a live offset effect grows a star on screen while the star itself stays unchanged
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'star.addEffect({ type: "offset", parameters }) draws an offset path. The dashed outline is the star as it really is.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const real = new Path.Star({ center: [280, 200], points: 6, radius1: 70, radius2: 130 });
  real.strokeColor = new Color(1, 1, 1, 0.6);
  real.dashArray = [4, 5];
  const star = real.clone();
  star.strokeColor = null;
  star.fillColor = new Color('#ff8a5b');
  const effect = star.addEffect({ type: 'offset', parameters: { distance: 20, join: 'round' } });
  let manual: number | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    effect.parameters = { ...effect.parameters, distance: manual ?? 5 + (Math.sin(event.time * 1.4) + 1) * 22 };
    real.bringToFront();
  };
  slider(stage, 'distance', -50, 60, 1, 20, (v) => (manual = v));
  select(stage, 'join', ['round', 'miter', 'bevel'] as const, (v) => (effect.parameters = { ...effect.parameters, join: v }), 'round');
  return stage.dispose;
};

export default mount;
