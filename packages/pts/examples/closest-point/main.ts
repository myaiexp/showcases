// The Op guide's first sketch: sort 100 Pts by distance and paint the closest red
import { CanvasSpace, Create, Num, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the Pt nearest to it turns red.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#f4f1e8', retina: true }));
  const form = space.getForm();
  let pts: Pt[] = [];

  space.add({
    start: () => {
      Num.seed('closest-point');
      pts = Array.from(Create.distributeRandom(space.innerBound, stage.preview ? 50 : 100));
    },
    animate: () => {
      const t = space.pointer;
      // a plain Array sort is an Op: it rearranges the Pts by distance to the pointer
      pts.sort((a, b) => a.$subtract(t).magnitudeSq() - b.$subtract(t).magnitudeSq());

      form.fillOnly('#123').points(pts, 2, 'circle');
      form.fill('#f03').point(pts[0]!, 5, 'circle');
      form.strokeOnly('#f03', 2).line([pts[0]!, space.pointer]);
      stage.info(`closest: ${pts[0]!.$round().toString()}, ${pts[0]!.$subtract(t).magnitude().toFixed(1)} px away`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('pts.sort( (a, b) => distance to pointer )');
  return stage.dispose;
};

export default mount;
