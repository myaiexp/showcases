// Sort by distance, then size every circle by its rank: nearest biggest
import { CanvasSpace, Create, Num, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the nearer a Pt is, the larger its circle.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#f4f1e8', retina: true }));
  const form = space.getForm();
  let pts: Pt[] = [];
  let maxSize = 20;

  space.add({
    start: () => {
      Num.seed('proximity-size');
      pts = Array.from(Create.distributeRandom(space.innerBound, stage.preview ? 50 : 100));
    },
    animate: () => {
      pts.sort((a, b) => a.$subtract(space.pointer).magnitudeSq() - b.$subtract(space.pointer).magnitudeSq());
      // rank 0 (nearest) gets the full size, the farthest gets none
      pts.forEach((p, i) => form.fill(`hsla(${340 - (i / pts.length) * 140},85%,55%,0.6)`).point(p, maxSize - (maxSize * i) / pts.length, 'circle'));
      stage.info(`size = ${maxSize} - ${maxSize} * rank / ${pts.length}`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.slider('size', { min: 6, max: 50, step: 1, value: maxSize, onInput: (v) => (maxSize = v) });
  stage.say('form.point( p, 20 - 20 * i / pts.length, "circle" )');
  return stage.dispose;
};

export default mount;
