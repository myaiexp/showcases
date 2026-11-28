// Dash: outline() of a dashed stroke gives one filled shape per dash, with the stroke's caps
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The path has a dashArray and a strokeCap; its outline is a compound path of the dashes, here pulled in a little each.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const ring = new Path.Circle({ center: [280, 200], radius: 120, strokeColor: new Color('white'), strokeWidth: 36, dashArray: [46, 58], insert: false });
  let cap: 'butt' | 'round' | 'square' = 'round';
  let shape: paper.PathItem | null = null;
  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (event.count % 3) return;
    ring.strokeCap = cap;
    ring.dashOffset = event.time * 30;
    shape?.remove();
    shape = ring.outline({ insert: false });
    scope.project.activeLayer.addChild(shape);
    shape.fillColor = new Color({ hue: 200 + Math.sin(event.time) * 40, saturation: 0.6, brightness: 1 });
    shape.strokeColor = new Color('white');
    shape.strokeWidth = 1.5;
  };
  select(stage, 'cap', ['round', 'butt', 'square'] as const, (v) => (cap = v), cap);
  return stage.dispose;
};

export default mount;
