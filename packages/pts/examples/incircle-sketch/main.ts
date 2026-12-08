// The Get started guide's finished sketch: a sheared square, triangles to the pointer, their incircles
import { CanvasSpace, Num, Rectangle, Triangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: it is the third corner of every triangle.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#f4f1e8', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    // rectangle: half the space, sheared back and forth every 5 seconds
    const rect = Rectangle.fromCenter(space.center, space.size.$divide(2));
    const poly = Rectangle.corners(rect);
    poly.shear2D(Num.cycle((time % 5000) / 5000) - 0.5, space.center);

    // triangles: each pair of neighbouring corners, joined to the pointer
    const tris = poly.segments(2, 1, true);
    tris.map((t) => t.push(space.pointer));

    // circles: the incircle of each triangle (none when a triangle collapses)
    const circles = tris.map((t) => Triangle.incircle(t)).filter((c) => c !== undefined);

    // drawing
    form.fillOnly('#123').polygon(poly);
    form.fill('#f03').circles(circles);
    form.strokeOnly('#fff', 3).polygons(tris);
    form.fill('#123').point(space.pointer, 5);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('poly.segments(2, 1, true) → Triangle.incircle');
  return stage.dispose;
};

export default mount;
