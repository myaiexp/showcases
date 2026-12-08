// The Group guide's trail: the last 50 pointer positions, one circle per 5 segments
import { CanvasSpace, Circle, Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: it leaves a trail of its last 50 positions.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const trail = new Group(); // ordinary Array methods work on a Group

  space.add(() => {
    trail.push(space.pointer.clone());
    if (trail.length > 50) trail.shift();

    form.strokeOnly('rgba(255,255,255,0.4)', 2).line(trail);
    // every 5 Pts along the trail, step 5: one circle at its centroid, bigger toward the head
    const chunks = trail.segments(5, 5);
    chunks.forEach((seg, i) => {
      const r = 6 + (i / Math.max(1, chunks.length - 1)) * 16;
      form.fill(`hsla(${200 + i * 14},80%,60%,0.35)`).stroke(`hsl(${200 + i * 14},85%,70%)`, 1.5).circle(Circle.fromCenter(seg.centroid(), r));
    });
    stage.info(`trail.length = ${trail.length}   trail.segments( 5, 5 ) -> ${chunks.length} Groups`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.4 });
  stage.say('trail.push(), trail.shift(), trail.segments( 5, 5 )');
  return stage.dispose;
};

export default mount;
