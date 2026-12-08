// The guide's first sketch: draw space.pointer with form.point
import { CanvasSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer over the canvas.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  // a player is just a function; it runs on every frame
  space.add(() => {
    form.point(space.pointer, 10);
    stage.info(`space.pointer = ${space.pointer.toString()}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('space.add( () => form.point( space.pointer, 10 ) )');
  return stage.dispose;
};

export default mount;
