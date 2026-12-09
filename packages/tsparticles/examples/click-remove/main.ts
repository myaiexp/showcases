// Click mode remove: each click deletes particles
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: "Click to remove particles." });
  const container = stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 60 : 140 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'remove' } },
          modes: {
            remove: { quantity: 5 },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost clicks at a new spot every 1.4 seconds.
  let i = 0;
  stage.demo(1400, () => {
    const k = i++;
    stage.ghost.click(stage.width * (0.2 + 0.2 * (k % 4)), stage.height * (k % 2 ? 0.65 : 0.35));
  });
  // Refill when the scene runs empty, so the card keeps showing something.
  stage.every(1000, () => {
    if (container.particles.count < 15) container.particles.push(50);
  });
  stage.say("onClick mode: 'remove', quantity 5");
  return stage.dispose;
};

export default mount;
