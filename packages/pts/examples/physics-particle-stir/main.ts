// Round Particles in a World with gravity and collisions, stirred by the pointer with Particle.hit
import { CanvasSpace, Color, Num, Particle, Pt, World } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Particles collide with each other and the walls. The pointer hits any particle within reach, away from itself.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  let world: World;
  let power = 2.2;

  space.add({
    start: () => {
      Num.seed('physics-particle-stir');
      world = new World(space.innerBound, 0.998, 500);
      const count = stage.preview ? 70 : 150;
      for (let i = 0; i < count; i++) {
        const p = new Particle(Num.random() * space.width, Num.random() * space.height * 0.7).size(4 + Num.random() * 7);
        world.add(p);
      }
      world.drawParticles((p) => {
        const speed = p.changed.magnitude(); // movement per 60 Hz frame
        const hex = Color.oklch(0.55 + Math.min(speed / 12, 0.35), 0.15, 230 - Math.min(speed * 14, 200)).toMode('rgb', true).hex;
        form.fillOnly(hex).point(p, p.radius, 'circle');
      });
    },
    animate: (_t, ftime) => {
      if (!world) return;
      const here = space.pointer;
      for (let i = 0; i < world.particleCount; i++) {
        const p = world.particle(i)!;
        const away = p.$subtract(here);
        const d = away.magnitude();
        const reach = 70;
        if (d < reach && d > 0.01) p.hit(away.unit().multiply(power * (1 - d / reach)));
      }
      world.update(ftime);
      form.strokeOnly('rgba(255,255,255,0.35)', 1.5).point(new Pt(here), 70, 'circle');
      stage.info(`World: ${world.particleCount} particles  gravity ${world.gravity.y}  friction ${world.friction}`);
    },
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.5, margin: 0.1 });
  stage.slider('Hit power', { min: 0, max: 6, step: 0.2, value: power, onInput: (v) => (power = v) });
  stage.slider('Gravity', { min: 0, max: 1500, step: 50, value: 500, onInput: (v) => world && (world.gravity = new Pt(0, v)) });
  stage.say(stage.preview ? 'World, Particle.hit' : 'new World(bound, friction, gravity) · world.add(new Particle(x, y).size(r)) · particle.hit(impulse)');
  return stage.dispose;
};

export default mount;
