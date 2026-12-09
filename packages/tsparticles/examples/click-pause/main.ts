// Click mode pause: each click toggles the animation
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click the scene to freeze it, click again to resume.' });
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
          events: { onClick: { enable: true, mode: 'pause' } },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost clicks every 1.6 seconds.
  stage.demo(1600, () => stage.ghost.click(stage.width / 2, stage.height / 2));
  stage.say("onClick mode: 'pause' (toggles)");
  return stage.dispose;
};

export default mount;
