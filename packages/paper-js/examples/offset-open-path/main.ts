// Offset: an open wave offset along its normals, one side per sign of the distance
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'On an open path a positive distance runs along the normals, a negative one against them.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group } = paper;

  const wave = new Path({ strokeColor: new Color('white'), strokeWidth: 4, strokeCap: 'round' });
  for (let i = 0; i <= 6; i++) wave.add([40 + i * 80, 200 + (i % 2 ? -70 : 70)]);
  wave.smooth({ type: 'catmull-rom' });
  const copies = new Group();
  let join: 'miter' | 'round' | 'bevel' = 'round';

  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (event.count % 4) return;
    wave.segments.forEach((s, i) => (s.point.y = 200 + (i % 2 ? -1 : 1) * (60 + Math.sin(event.time + i) * 22)));
    wave.smooth({ type: 'catmull-rom' });
    copies.removeChildren();
    for (const d of [-48, -24, 24, 48]) {
      const copy = wave.offset(d, { join, insert: false });
      copy.strokeColor = new Color({ hue: d > 0 ? 330 : 190, saturation: 0.6, brightness: 1, alpha: 1 - Math.abs(d) / 90 });
      copy.strokeWidth = 2;
      copies.addChild(copy);
    }
  };
  select(stage, 'join', ['round', 'miter', 'bevel'] as const, (v) => (join = v), join);
  return stage.dispose;
};

export default mount;
