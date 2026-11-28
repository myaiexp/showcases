// A wobbling star and its offsets: PathItem#offset grows and shrinks it into contour rings
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Each ring is star.offset(d): positive grows, negative shrinks.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group } = paper;

  // The source shape: a seven-point star whose points breathe over time. It stays a polygon:
  // offsetting curved segments costs several times more, and round joins smooth the rings anyway.
  const star = new Path.Star({ center: [280, 200], points: 7, radius1: 60, radius2: 120 });
  star.strokeColor = new Color('white');
  star.strokeWidth = 2.5;
  const base = star.segments.map((s) => s.point.clone());

  const rings = new Group();
  const distances = [-36, -18, 14, 32, 52, 74];
  let join: 'miter' | 'round' | 'bevel' = 'round';

  scope.view.onFrame = (event: { time: number }) => {
    star.segments.forEach((segment, i) => {
      const wobble = Math.sin(event.time * 1.6 + i * 1.3) * 14;
      const out = base[i]!.subtract(star.position).normalize(wobble);
      segment.point = base[i]!.add(out);
    });
    star.rotate(0.15);
    rings.removeChildren();
    for (const d of distances) {
      // insert: false keeps the result out of the layer, so the group holds it.
      const ring = star.offset(d, { join, insert: false });
      ring.strokeColor = new Color({ hue: 200 + d * 1.6, saturation: 0.75, brightness: 1 });
      ring.strokeWidth = d < 0 ? 1.5 : 2;
      ring.opacity = 1 - Math.abs(d) / 110;
      rings.addChild(ring);
    }
  };

  select(stage, 'join', ['round', 'miter', 'bevel'] as const, (v) => (join = v), join);
  return stage.dispose;
};

export default mount;
