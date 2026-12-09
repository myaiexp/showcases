// Hover mode connect: lines join the particles inside a circle at the pointer
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: "Move the pointer over the scene." });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 60 : 120 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          // Listen on the canvas only; the default, 'window', would follow the pointer anywhere on the page.
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'connect' } },
          modes: {
            connect: { distance: 80, radius: 120, links: { opacity: 0.7 } },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides across the scene.
  if (stage.preview) stage.ghost.wander(0.8);
  stage.say("onHover mode: 'connect'");
  return stage.dispose;
};

export default mount;
