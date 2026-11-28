// Effects: the outline effect draws a stroke as a filled area, and getEffectOutput hands it over
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The curve has four segments. With the outline effect its output is a closed shape, whose segments are marked by the dots.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group } = paper;

  const curve = new Path({ strokeColor: new Color('#8fe3ff'), strokeWidth: 36, strokeCap: 'round', strokeJoin: 'round' });
  curve.add([70, 280], [190, 110], [330, 290], [490, 120]);
  curve.smooth();
  const effect = curve.addEffect({ type: 'outline' });
  const dots = new Group();
  scope.view.onFrame = (event: { time: number }) => {
    curve.segments.forEach((s, i) => (s.point.y += Math.sin(event.time * 1.5 + i * 1.7) * 0.6));
    dots.removeChildren();
    const output = effect.visible ? curve.getEffectOutput() : null;
    if (!output) return;
    const paths = (output.children ?? [output]) as paper.Path[];
    for (const path of paths) {
      for (const s of path.segments ?? []) dots.addChild(new Path.Circle({ center: s.point, radius: 3.5, fillColor: new Color('white') }));
    }
  };
  checkbox(stage, 'outline effect', true, (v) => (effect.visible = v));
  return stage.dispose;
};

export default mount;
