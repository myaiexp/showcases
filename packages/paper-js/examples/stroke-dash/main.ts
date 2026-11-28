// Dashed strokes: dashArray patterns and an animated dashOffset
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'dashArray lists dash and gap lengths; dashOffset shifts the pattern, so changing it every frame makes it march.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path } = paper;

  const patterns: Record<string, number[]> = { 'dashes 20 10': [20, 10], 'dots 1 14': [1, 14], 'long-short 40 8 8 8': [40, 8, 8, 8], 'solid': [] };
  let name = 'dashes 20 10';
  const shapes = [
    new Path.Circle({ center: [160, 200], radius: 110, strokeColor: '#5ad1ff', strokeWidth: 8, strokeCap: 'round' }),
    new Path({ segments: [[330, 300], [390, 100], [450, 300], [510, 100]], strokeColor: '#ff6fb5', strokeWidth: 8, strokeCap: 'round', strokeJoin: 'round' }),
  ];
  shapes[0]!.dashArray = patterns[name]!;

  const apply = (): void => {
    for (const shape of shapes) shape.dashArray = patterns[name]!;
  };
  apply();
  scope.view.onFrame = (event: { time: number }) => {
    // dashOffset moves the pattern along the path.
    shapes[0]!.dashOffset = -event.time * 30;
    shapes[1]!.dashOffset = event.time * 30;
    if (stage.preview && Math.floor(event.time / 2.5) % 3 !== cycle) {
      cycle = Math.floor(event.time / 2.5) % 3;
      name = Object.keys(patterns)[cycle]!;
      apply();
    }
  };
  let cycle = 0;
  select(stage, 'dashArray', Object.keys(patterns), (v) => {
    name = v;
    apply();
  }, name);
  return stage.dispose;
};

export default mount;
