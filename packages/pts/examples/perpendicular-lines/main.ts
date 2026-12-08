// Line.perpendicularFromPt drops every point onto a line that follows the pointer
import { CanvasSpace, Create, Line, Num, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the path runs from the top-left corner through it, on and on.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#f4f1e8', retina: true }));
  const form = space.getForm();
  let pts: Pt[] = [];

  space.add({
    start: () => {
      Num.seed('perpendicular-lines');
      pts = Array.from(Create.distributeRandom(space.innerBound, stage.preview ? 40 : 90));
    },
    animate: () => {
      const path = [new Pt(), space.pointer];
      // for each Pt: the nearest spot on the (infinite) path
      const perpends = pts.map((p) => [p, Line.perpendicularFromPt(path, p)] as const);

      form.strokeOnly('rgba(255,0,51,0.25)', 1).line([new Pt(), space.pointer.$unit().multiply(3000)]);
      perpends.forEach(([p, foot]) => {
        if (!foot) return;
        form.strokeOnly('#123', 1).line([p, foot]);
        form.fillOnly('#f03').point(foot, 2, 'circle');
      });
      form.fillOnly('#123').points(pts, 2, 'circle');
      form.strokeOnly('#f03', 2.5).line(path);
      stage.info(`${perpends.length} Pts dropped onto the path from ( 0, 0 ) to ${space.pointer.$round().toString()}`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('Line.perpendicularFromPt( path, pt )');
  return stage.dispose;
};

export default mount;
