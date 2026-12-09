// Particles ride a curl-noise field while the trail plugin fades the frame
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);

  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        // Instead of clearing, each frame is painted over with this colour at 1/length opacity,
        // so every particle leaves a fading streak behind it.
        trail: { enable: true, length: 40, fill: { color: { value: '#07080d' } } },
        particles: {
          number: { value: stage.preview ? 140 : 360 },
          paint: {
            fill: {
              enable: true,
              // Each particle starts somewhere between cyan and magenta and drifts slowly round the wheel.
              color: {
                value: { h: { min: 180, max: 300 }, s: 90, l: 65 },
                animation: { h: { enable: true, speed: 2 } },
              },
            },
          },
          size: { value: { min: 0.6, max: 1.6 } },
          opacity: { value: 0.8 },
          move: {
            enable: true,
            speed: 1.2,
            outModes: 'out',
            // curlNoise steers each particle along a divergence-free flow: no sinks, so the
            // streams curl around each other instead of clumping. step sets the eddy size.
            path: { enable: true, generator: 'curlNoise', options: { speed: 0.25, step: stage.preview ? 160 : 260 } },
          },
        },
      },
    }),
  );

  stage.say("move.path.generator: 'curlNoise' + trail");
  return stage.dispose;
};

export default mount;
