// A busy scene painted once offscreen, then copied to the visible canvas every frame
import { CanvasSpace, Circle, Create, Num } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hundreds of circles are drawn once on an offscreen canvas. Each frame only copies it and adds the moving ring.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true, offscreen: true }));
  const form = space.getForm();
  let drawn = 0;
  let live = true;

  space.add({
    start: () => {
      Num.seed('offscreen-render');
      // everything between useOffscreen( true ) and useOffscreen( false ) goes to the hidden canvas
      form.useOffscreen(true, '#0e1220');
      const pts = Create.distributeRandom(space.innerBound, stage.preview ? 300 : 700);
      pts.forEach((p, i) => {
        form.fill(`hsla(${(i * 7) % 360},65%,55%,0.25)`).stroke(`hsla(${(i * 7) % 360},70%,70%,0.5)`, 1).circle(Circle.fromCenter(p, 4 + Num.random() * 14));
      });
      drawn = pts.length;
      form.useOffscreen(false);
    },
    animate: (time) => {
      if (!drawn) return;
      form.renderOffscreen(); // one drawImage instead of redrawing every circle
      const r = 20 + 10 * Math.sin(time / 400);
      if (live) form.strokeOnly('#fff', 2).circle(Circle.fromCenter(space.pointer, r));
      stage.info(`${drawn} circles drawn once; each frame: form.renderOffscreen() then 1 live circle`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander();
  stage.toggle('live ring', { checked: live, onChange: (v) => (live = v) });
  stage.say('setup( { offscreen: true } ), form.useOffscreen(), form.renderOffscreen()');
  return stage.dispose;
};

export default mount;
