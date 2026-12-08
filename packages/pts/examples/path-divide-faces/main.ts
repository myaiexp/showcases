// Path.divide cuts three overlapping shapes into faces, which drift apart as the pointer moves away from the centre
import { CanvasSpace, Color, Geom, Num, Path, Polygon, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move away from the centre to pull the faces apart. Every region of overlap is its own face.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const t = time / 1000;
    const r = Math.min(space.width, space.height) * 0.27;
    const c = space.center;
    // a triangle, a square and a hexagon, slowly turning
    const shapes = [3, 4, 6].map((sides, i) => {
      const at = c.$add([Math.cos(i * 2.1 + t * 0.3) * r * 0.45, Math.sin(i * 2.1 + t * 0.3) * r * 0.45]);
      const poly = Polygon.fromCenter(at, r * (1 + i * 0.12), sides);
      poly.rotate2D(t * (0.2 + i * 0.1), at);
      return poly;
    });

    const faces = Path.divide(shapes); // an array of faces, each a list of rings
    const pull = Num.clamp(space.pointer.$subtract(c).magnitude() / (Math.min(space.width, space.height) * 0.5), 0, 1) * r * 0.5;

    faces.forEach((face, i) => {
      // push each face away from the middle, along the direction of its own centroid
      const mid = Geom.centroid(face[0]!);
      const dir = mid.$subtract(c);
      const shift = dir.magnitude() > 0.001 ? dir.unit().multiply(pull) : new Pt(0, 0);
      const moved = face.map((ring) => ring.map((p) => p.$add(shift)));
      const hex = Color.oklch(0.62 + (i % 3) * 0.08, 0.16, (i * 360) / faces.length + t * 10).toMode('rgb', true).hex;
      form.fill(hex).stroke('#0e1220', 2, 'round').compound(moved);
    });
    stage.info(`Path.divide([triangle, square, hexagon]) → ${faces.length} faces`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.9 });
  stage.say(stage.preview ? 'Path.divide → faces' : 'Path.divide(shapes) → faces[i] = [outline, ...holes] → form.compound(face)');
  return stage.dispose;
};

export default mount;
