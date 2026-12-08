// Circle.withinBound tests which Pts of a grid sit inside the pointer's circle
import { CanvasSpace, Circle, Create, Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer: dots inside its circle light up and grow with how deep they are.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let grid: Group = new Group();
  let radius = 80;

  space.add({
    start: () => {
      const step = stage.preview ? 16 : 18;
      grid = Create.gridPts(space.innerBound, Math.floor(space.width / step), Math.floor(space.height / step));
    },
    animate: (time) => {
      if (!grid.length) return;
      const r = radius * (1 + 0.15 * Math.sin(time / 600));
      const circle = Circle.fromCenter(space.pointer, r);
      let inside = 0;
      grid.forEach((p) => {
        if (Circle.withinBound(circle, p)) {
          inside++;
          const depth = 1 - p.$subtract(space.pointer).magnitude() / r;
          form.fillOnly(`hsl(${190 + depth * 120},85%,${55 + depth * 20}%)`).point(p, 2 + depth * 4, 'circle');
        } else {
          form.fillOnly('rgba(255,255,255,0.22)').point(p, 1.5, 'circle');
        }
      });
      form.strokeOnly('rgba(255,255,255,0.5)', 1.5).circle(circle);
      stage.info(`${inside} of ${grid.length} Pts: Circle.withinBound( circle, pt ) is true`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.slider('radius', { min: 30, max: 160, step: 1, value: radius, onInput: (v) => (radius = v) });
  stage.say('Circle.withinBound( circle, pt )');
  return stage.dispose;
};

export default mount;
