// Rectangle.hasIntersectRect2D and intersectRect2D: an overlap flag and the crossing Pts
import { CanvasSpace, Pt, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: a rectangle follows it. Dots mark where the two outlines cross.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  space.add((time) => {
    const wobble = 1 + 0.2 * Math.sin(time / 700);
    const fixed = Rectangle.fromCenter(space.center, new Pt(space.width * 0.42, space.height * 0.5));
    const mine = Rectangle.fromCenter(space.pointer, new Pt(space.width * 0.3 * wobble, space.height * 0.34 / wobble));

    const touching = Rectangle.hasIntersectRect2D(fixed, mine);
    const crossings = Rectangle.intersectRect2D(fixed, mine);

    form.fill('rgba(77,171,255,0.15)').stroke('#4dabff', 2).rect(fixed);
    form.fill(touching ? 'rgba(255,209,102,0.25)' : 'rgba(255,255,255,0.05)').stroke(touching ? '#ffd166' : 'rgba(255,255,255,0.5)', 2).rect(mine);
    form.fillOnly('#ff5a7a').points(crossings, 5, 'circle');
    stage.info(`hasIntersectRect2D = ${touching}\nintersectRect2D -> ${crossings.length} Pts: ${crossings.map((p) => p.$round().toString()).join(' ')}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('Rectangle.hasIntersectRect2D( a, b ), Rectangle.intersectRect2D( a, b )');
  return stage.dispose;
};

export default mount;
