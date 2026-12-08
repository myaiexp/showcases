// Each pair of neighbouring corners plus the pointer makes a triangle
import { CanvasSpace, Num, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: it is the third corner of all four triangles.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#f4f1e8', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const rect = Rectangle.fromCenter(space.center, space.size.$divide(2));
    const poly = Rectangle.corners(rect);
    poly.shear2D(Num.cycle((time % 5000) / 5000) - 0.5, space.center);

    // segments( 2, 1, true ): every 2 corners, stepping 1, looping back to the start
    const tris = poly.segments(2, 1, true);
    tris.map((t) => t.push(space.pointer));

    form.fillOnly('#123').polygon(poly);
    form.fill('rgba(255,0,51,0.12)').stroke('#f03', 2).polygons(tris);
    form.fill('#123').point(space.pointer, 5);
    stage.info(`${tris.length} triangles, each with ${tris[0]!.length} Pts`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('poly.segments( 2, 1, true ), then t.push( space.pointer )');
  return stage.dispose;
};

export default mount;
