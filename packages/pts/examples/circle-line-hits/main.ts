// Circle.intersectLine2D finds where each sweeping line enters and leaves a circle
import { CanvasSpace, Circle, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: the circle follows it. Each line is a segment, so some end before they reach the circle.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  const N = 11;

  space.add((time) => {
    const t = time / 1000;
    const circle = Circle.fromCenter(space.pointer, Math.min(space.width, space.height) * 0.22);
    form.fill('rgba(77,171,255,0.12)').stroke('#4dabff', 2).circle(circle);

    let hits = 0;
    for (let i = 0; i < N; i++) {
      const y = (space.height * (i + 0.5)) / N;
      const sway = Math.sin(t * 0.7 + i * 0.6);
      // a horizontal segment whose ends slide, sometimes stopping short of the circle
      const line = [new Pt(space.width * (0.05 + 0.25 * (1 + sway) * 0.5), y + sway * 8), new Pt(space.width * (0.75 + 0.2 * Math.sin(t * 0.5 + i)), y - sway * 8)];
      const cuts = Circle.intersectLine2D(circle, line);
      hits += cuts.length;
      form.strokeOnly(cuts.length ? '#ffd166' : 'rgba(255,255,255,0.3)', cuts.length ? 2 : 1).line(line);
      form.fillOnly('#ff5a7a').points(cuts, 4, 'circle');
      if (cuts.length === 2) form.strokeOnly('#ff5a7a', 3).line(cuts);
    }
    stage.info(`${hits} crossing points; the red chord is drawn when a line cuts through (2 points)`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.9 });
  stage.say('Circle.intersectLine2D( circle, line )');
  return stage.dispose;
};

export default mount;
