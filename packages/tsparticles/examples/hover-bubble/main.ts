// Hover mode bubble: particles swell and brighten near the pointer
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
          opacity: { value: 0.5 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          // Listen on the canvas only; the default, 'window', would follow the pointer anywhere on the page.
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'bubble' } },
          modes: {
            bubble: { distance: 110, size: 14, duration: 0.6, opacity: 1, color: '#fde68a' },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides across the scene.
  if (stage.preview) stage.ghost.wander(0.8);
  stage.say("onHover mode: 'bubble'");
  return stage.dispose;
};

export default mount;
