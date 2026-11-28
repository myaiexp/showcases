// Offset: PathItem#offset with the join and miterLimit options on a sharp polygon
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Positive distances grow the arrow; where its corners turn away, join picks miter, round or bevel. A low miterLimit turns long miters into bevels.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group } = paper;

  const arrow = new Path({ closed: true, segments: [[150, 250], [280, 70], [410, 250], [330, 250], [330, 330], [230, 330], [230, 250]] });
  arrow.scale(0.85, new paper.Point(280, 200));
  arrow.fillColor = new Color(1, 1, 1, 0.9);
  const rings = new Group();
  let join: 'miter' | 'round' | 'bevel' = 'miter';
  let miterLimit = 10;

  scope.view.onFrame = (event: { time: number }) => {
    rings.removeChildren();
    for (let i = 4; i >= 1; i--) {
      const d = i * (11 + Math.sin(event.time * 1.5) * 4);
      const ring = arrow.offset(d, { join, miterLimit, insert: false });
      ring.fillColor = new Color({ hue: 190 + i * 28, saturation: 0.7, brightness: 1, alpha: 0.55 });
      rings.addChild(ring);
    }
    arrow.bringToFront();
  };
  select(stage, 'join', ['miter', 'round', 'bevel'] as const, (v) => (join = v), join);
  slider(stage, 'miterLimit', 1, 10, 0.5, miterLimit, (v) => (miterLimit = v));
  return stage.dispose;
};

export default mount;
