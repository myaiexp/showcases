// A rectangle's corners as a Group, sheared back and forth with Group.shear2D
import { CanvasSpace, Num, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The outline is the rectangle (2 Pts); the fill is its 4 corners, sheared.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#f4f1e8', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    // a rectangle is a Group of 2 Pts (top-left, bottom-right); its corners are a Group of 4
    const rect = Rectangle.fromCenter(space.center, space.size.$divide(2));
    const poly = Rectangle.corners(rect);
    // shear around the centre, cycling between -0.5 and 0.5 every 5 seconds
    const shear = Num.cycle((time % 5000) / 5000) - 0.5;
    poly.shear2D(shear, space.center);

    form.fillOnly('#123').polygon(poly);
    form.strokeOnly('#f03', 2).rect(rect);
    stage.info(`shear = ${shear.toFixed(3)}\ncorners = ${poly.map((p) => p.$round().toString()).join('  ')}`);
  });

  space.play();
  stage.say('Rectangle.fromCenter → Rectangle.corners → poly.shear2D( amount, anchor )');
  return stage.dispose;
};

export default mount;
