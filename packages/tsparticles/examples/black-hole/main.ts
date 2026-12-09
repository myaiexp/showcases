// Two emitters stream particles past an absorber that bends and swallows them
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the black hole around.' });
  const scale = stage.preview ? 0.55 : 1;

  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#04030a' },
        particles: {
          number: { value: 0 },
          paint: {
            fill: {
              enable: true,
              // Each particle starts at a random hue and drifts through the warm end of the wheel.
              color: { value: ['#ffb347', '#ff6f91', '#8ec5ff'], animation: { enable: true, speed: 20 } },
            },
          },
          size: { value: { min: 1, max: 2.6 * scale } },
          opacity: { value: { min: 0.5, max: 1 } },
          // angle.value is the width of each emitter's spray cone, in degrees.
          move: { enable: true, speed: 3 * scale, angle: { value: 12, offset: 0 }, outModes: 'destroy' },
          // Particles fade out of existence after a while, so the orbits never clog.
          life: { duration: { value: { min: 6, max: 10 } }, count: 1 },
        },
        // Two streams aimed past the centre, not at it: the absorber bends them as they pass.
        emitters: [
          {
            position: { x: 0, y: 25 },
            direction: 'right',
            rate: { quantity: 3, delay: 0.05 },
            size: { width: 0, height: 10 },
          },
          {
            position: { x: 100, y: 75 },
            direction: 'left',
            rate: { quantity: 3, delay: 0.05 },
            size: { width: 0, height: 10 },
          },
        ],
        absorbers: {
          position: { x: 50, y: 50 },
          color: { value: '#000000' },
          opacity: 1,
          // density is how hard it pulls; it grows as it swallows particles, up to limit.
          size: { value: 12 * scale, density: 14, limit: { radius: 24 * scale } },
          // Particles that reach it are destroyed (the default), so the streams slingshot or fall in.
          destroy: true,
          draggable: true,
        },
      },
    }),
  );

  stage.say('emitters + absorbers { density, destroy }');
  return stage.dispose;
};

export default mount;
