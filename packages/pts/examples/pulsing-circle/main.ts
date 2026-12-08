// A circle at the pointer that pulses once a second, timed with Num.cycle
import { CanvasSpace, Num } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the circle follows and pulses.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let size = 20;

  space.add((time) => {
    // (time % 1000) / 1000 runs 0 to 1 every second; Num.cycle turns it into 0...1...0
    const radius = Num.cycle((time % 1000) / 1000) * size;
    form.fill('#09f').point(space.pointer, radius, 'circle');
    stage.info(`radius = Num.cycle( ${((time % 1000) / 1000).toFixed(2)} ) * ${size} = ${radius.toFixed(1)}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.slider('size', { min: 5, max: 60, step: 1, value: size, onInput: (v) => (size = v) });
  stage.say('radius = Num.cycle( (time % 1000) / 1000 ) * 20');
  return stage.dispose;
};

export default mount;
