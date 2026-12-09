// Click mode pop: a click destroys the particle under the pointer
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: "Click a particle to pop it." });
  const container = stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 14 : 30 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          // Big, slow particles are easy to hit: pop only looks one pixel around the click.
          size: { value: { min: 10, max: 16 } },
          move: { enable: true, speed: 0.5, outModes: 'bounce' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'pop' } },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost clicks on a particle every 1.2 seconds.
  stage.demo(1200, () => {
    const p = container.particles.filter(() => true)[0];
    if (p) stage.ghost.click(p.getPosition().x, p.getPosition().y);
  });
  
  // Refill when the scene runs empty, so the card keeps showing something.
  stage.every(1000, () => {
    if (container.particles.count < 8) container.particles.push(30);
  });
  stage.say("onClick mode: 'pop'");
  return stage.dispose;
};

export default mount;
