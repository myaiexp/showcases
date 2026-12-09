// A mode array: hover runs repulse, bubble and grab together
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
          number: { value: stage.preview ? 40 : 90 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: ['repulse', 'bubble', 'grab'] } },
          modes: {
            repulse: { distance: 70, speed: 0.4 },
            bubble: { distance: 130, size: 8, duration: 0.4, opacity: 1 },
            grab: { distance: 150, links: { opacity: 0.5 } },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides across the scene.
  if (stage.preview) stage.ghost.wander(0.8);
  stage.say("onHover mode: ['repulse', 'bubble', 'grab']");
  return stage.dispose;
};

export default mount;
