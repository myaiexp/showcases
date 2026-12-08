// A World whose gravity direction turns round, with friction and damping sliders for the bouncing Particles
import { CanvasSpace, Color, Const, Num, Particle, Pt, World } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Gravity turns slowly. Lower friction slows everything down; damping controls how much energy a wall bounce keeps.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1018', retina: true }));
  const form = space.getForm();

  let world: World;
  let strength = 700;
  let spin = true;
  let angle = Math.PI / 2;

  space.add({
    start: () => {
      Num.seed('physics-gravity-friction');
      world = new World(space.innerBound, 0.999, 0);
      world.damping = 0.9;
      for (let i = 0; i < (stage.preview ? 20 : 36); i++) {
        world.add(new Particle(space.width * (0.1 + Num.random() * 0.8), space.height * (0.1 + Num.random() * 0.8)).size(5 + Num.random() * 8));
      }
      world.drawParticles((p) => form.fillOnly(Color.oklch(0.6 + p.radius / 40, 0.15, p.radius * 22).toMode('rgb', true).hex).point(p, p.radius, 'circle'));
    },
    animate: (time, ftime) => {
      if (!world) return;
      if (spin) angle = (time / 4000) % Const.two_pi;
      // gravity is a Pt: any direction, any strength
      world.gravity = new Pt(Math.cos(angle) * strength, Math.sin(angle) * strength);
      world.update(ftime);
      const c = space.center;
      form.strokeOnly('#ffd166', 3).line([c, c.$add([Math.cos(angle) * 36, Math.sin(angle) * 36])]);
      form.fillOnly('#ffd166').point(c.$add([Math.cos(angle) * 36, Math.sin(angle) * 36]), 5, 'circle');
      stage.info(`gravity [${world.gravity.x.toFixed(0)}, ${world.gravity.y.toFixed(0)}]  friction ${world.friction}  damping ${world.damping}`);
    },
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Gravity', { min: 0, max: 1500, step: 50, value: strength, onInput: (v) => (strength = v) });
  stage.slider('Friction', { min: 0.9, max: 1, step: 0.002, value: 0.999, format: (v) => v.toFixed(3), onInput: (v) => world && (world.friction = v) });
  stage.slider('Damping', { min: 0.3, max: 1, step: 0.05, value: 0.9, onInput: (v) => world && (world.damping = v) });
  stage.toggle('Turn gravity', { checked: spin, onChange: (v) => (spin = v) });
  stage.say(stage.preview ? 'world.gravity, friction, damping' : 'world.gravity = new Pt(x, y) · world.friction · world.damping');
  return stage.dispose;
};

export default mount;
