// Boolean: PathItem#reorient flips alternate windings so nested circles become rings
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [560, 400],
    hint: 'Both compound paths hold the same concentric circles, all wound the same way, with the non-zero rule. reorient() turns alternate ones around, so they cut holes.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, CompoundPath, Color } = paper;

  const radii = [105, 85, 62, 40, 18];
  const build = (cx: number, t: number): paper.CompoundPath => {
    const compound = new CompoundPath({ fillRule: 'nonzero' });
    radii.forEach((r, i) => compound.addChild(new Path.Circle({ center: [cx + Math.sin(t + i) * 8, 200], radius: r + Math.sin(t * 2 + i) * 4 })));
    return compound;
  };
  let fixIt = true;
  let a: paper.PathItem | null = null;
  let b: paper.PathItem | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    const t = event.time;
    a?.remove();
    b?.remove();
    a = build(150, t);
    b = build(410, t);
    if (fixIt) b.reorient();
    a.fillColor = new Color({ hue: 200, saturation: 0.35, brightness: 1 });
    b.fillColor = new Color({ hue: 20 + Math.sin(t) * 20, saturation: 0.7, brightness: 1 });
    a.strokeColor = b.strokeColor = new Color('white');
  };
  checkbox(stage, 'reorient right side', true, (v) => (fixIt = v));
  return stage.dispose;
};

export default mount;
