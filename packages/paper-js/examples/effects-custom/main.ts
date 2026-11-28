// Effects: new Effect registers a zigzag effect whose onApply returns what the item draws
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'showcase-effects-custom resamples the art and pushes every other point sideways. The circle underneath is still a four-segment path.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  // Registered under its type for the whole page; creating it again replaces it.
  new paper.Effect({
    type: 'showcase-effects-custom',
    label: 'Zigzag',
    parameters: {
      size: { label: 'Size', type: 'number', range: [0, 30], value: 8 },
      step: { label: 'Step', type: 'number', range: [4, 40], value: 14 },
    },
    onApply(this: { size: number; step: number }, event: { art: paper.Item }) {
      const instance = this;
      const zig = (path: paper.Path): void => {
        const count = Math.max(3, Math.round(path.length / instance.step));
        const points: paper.Point[] = [];
        for (let i = 0; i < count; i++) {
          const offset = (i / count) * path.length;
          const push = (i % 2 ? 1 : -1) * instance.size;
          points.push(path.getPointAt(offset).add(path.getNormalAt(offset).multiply(push)));
        }
        path.removeSegments();
        path.addSegments(points.map((p) => new paper.Segment(p)));
      };
      for (const child of (event.art.children ?? [event.art]) as paper.Path[]) zig(child);
      return event.art;
    },
  });

  const circle = new Path.Circle({ center: [280, 200], radius: 120, strokeColor: new Color('#ff9ecb'), strokeWidth: 5 });
  const effect = circle.addEffect({ type: 'showcase-effects-custom' });
  let manual: number | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    effect.parameters = { size: manual ?? 4 + (Math.sin(event.time * 2) + 1) * 8, step: 14 };
    circle.rotate(0.3);
  };
  slider(stage, 'size', 0, 30, 1, 8, (v) => (manual = v));
  return stage.dispose;
};

export default mount;
