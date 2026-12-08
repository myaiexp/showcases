// Circle.intersectCircle2D finds where the pointer's circle crosses a ring of circles
import { CanvasSpace, Circle, Create } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: its circle crosses the ring of circles. Dots mark every crossing.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let radius = 60;

  space.add((time) => {
    const R = Math.min(space.width, space.height) * 0.3;
    const ring = Create.radialPts(space.center, R, 7, time / 6000);
    const circles = ring.map((p) => Circle.fromCenter(p, R * 0.55));
    const mine = Circle.fromCenter(space.pointer, radius);

    form.strokeOnly('rgba(255,255,255,0.25)', 1.5).circles(circles);
    form.fill('rgba(255,209,102,0.12)').stroke('#ffd166', 2).circle(mine);
    let count = 0;
    circles.forEach((c) => {
      // a Group of 0, 1 or 2 points
      const hits = Circle.intersectCircle2D(mine, c);
      count += hits.length;
      form.fillOnly('#ff5a7a').points(hits, 4, 'circle');
    });
    stage.info(`${count} crossings of the circle at ${space.pointer.$round().toString()}, radius ${radius}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.slider('radius', { min: 20, max: 150, step: 1, value: radius, onInput: (v) => (radius = v) });
  stage.say('Circle.intersectCircle2D( a, b )');
  return stage.dispose;
};

export default mount;
