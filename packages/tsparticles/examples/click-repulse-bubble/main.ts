// Click mode array: one click repulses and bubbles the nearby particles
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: "Click anywhere." });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 70 : 140 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: ['repulse', 'bubble'] } },
          modes: {
            repulse: { distance: 150, duration: 0.8, speed: 1.5, factor: 30 },
            bubble: { distance: 150, size: 9, duration: 0.8, opacity: 1, color: '#ffffff' },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost clicks every 1.6 seconds.
  let i = 0;
  stage.demo(1600, () => stage.ghost.click(stage.width * (0.25 + 0.5 * (i++ % 2)), stage.height / 2));
  stage.say("onClick mode: ['repulse', 'bubble']");
  return stage.dispose;
};

export default mount;
