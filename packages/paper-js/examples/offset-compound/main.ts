// Offset: a compound path with a hole grows and shrinks, and the hole answers the other way
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Growing a compound path shrinks its holes; once a hole closes it is gone. Negative distances do the reverse.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, CompoundPath, Color } = paper;

  const base = new CompoundPath({
    children: [
      new Path.Rectangle({ center: [280, 200], size: [300, 220], radius: 40 }),
      new Path.Circle({ center: [220, 200], radius: 38 }),
      new Path.Star({ center: [340, 200], points: 5, radius1: 22, radius2: 48 }),
    ],
    fillColor: new Color(1, 1, 1, 0.14),
    strokeColor: new Color(1, 1, 1, 0.7),
  });
  base.reorient();
  let manual: number | null = null;
  let result: paper.PathItem | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    const d = manual ?? Math.sin(event.time * 0.9) * 50;
    result?.remove();
    result = base.offset(d, { join: 'round' });
    result.fillColor = new Color({ hue: d > 0 ? 160 : 20, saturation: 0.65, brightness: 1, alpha: 0.85 });
    result.strokeColor = null;
    result.sendToBack();
  };
  slider(stage, 'distance', -60, 60, 1, 0, (v) => (manual = v));
  return stage.dispose;
};

export default mount;
