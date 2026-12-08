// The same drawing code on an SVGSpace: every shape becomes a real element in the page
import { Create, Pt, SVGSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer. This is an <svg> element, so you can inspect its shapes in the browser tools.' });
  const space = stage.own(new SVGSpace(stage.pane({ svg: true })).setup({ bgcolor: '#0e1220', resize: true }));
  const form = space.getForm(); // an SVGForm: the CanvasForm drawing API, writing svg

  space.add((time) => {
    const R = Math.min(space.width, space.height) * 0.38;
    const ring = Create.radialPts(space.center, R, 18, time / 5000);
    ring.forEach((p, i) => {
      const near = 1 - Math.min(1, p.$subtract(space.pointer).magnitude() / (R * 1.5));
      form.strokeOnly(`hsla(${200 + i * 8},80%,65%,${0.15 + near * 0.6})`, 1 + near * 2).line([p, space.pointer]);
    });
    form.fillOnly('#4dabff').points(ring, 4, 'circle');
    form.fill('rgba(255,209,102,0.3)').stroke('#ffd166', 2).circle([space.pointer, new Pt(14, 14)]);
    stage.info(`the svg holds ${space.element.querySelectorAll('*').length} elements right now`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.say('new SVGSpace( svg ).getForm(): the same form calls');
  return stage.dispose;
};

export default mount;
