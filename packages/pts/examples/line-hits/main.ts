// Pairs of Pts make lines; a Group.op of Line.intersectLine2D finds the ones the pointer line crosses
import { CanvasSpace, Create, Group, Line, Num, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the red line runs from the centre to it. Lines it cuts turn red.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#f4f1e8', retina: true }));
  const form = space.getForm();
  let pairs: Group[] = [];

  space.add({
    start: () => {
      Num.seed('line-hits');
      const pts = Group.fromPtArray(Array.from(Create.distributeRandom(space.innerBound, stage.preview ? 40 : 100)));
      pairs = pts.segments(2, 2); // every 2 Pts: one line each
    },
    animate: () => {
      // the Group of two Pts becomes a function waiting for the second line
      const hit = new Group(space.center, space.pointer).op(Line.intersectLine2D);
      const crossings = pairs.map((pair) => ({ pair, at: hit(pair) as Pt | undefined }));

      crossings.forEach(({ pair, at }) => form.strokeOnly(at ? '#f03' : 'rgba(17,34,51,0.35)', at ? 2 : 1).line(pair));
      form.fillOnly('#123').points(crossings.filter((c) => c.at).map((c) => c.at!), 4, 'circle');
      form.strokeOnly('#123', 2).line([space.center, space.pointer]);
      stage.info(`${pairs.length} lines, ${crossings.filter((c) => c.at).length} crossed by the line from the centre`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('new Group( a, b ).op( Line.intersectLine2D ), then hit( pair )');
  return stage.dispose;
};

export default mount;
