// Absorbers plugin: onClick mode: 'absorber'
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click to drop an absorber.' });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 50 : 110 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 1.5, max: 3.5 } },
          move: { enable: true, speed: 1.2, outModes: 'out' },
          opacity: { value: 0.9 },
        },
        absorbers: [],
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'absorber' } },
          modes: {
            absorbers: {
              color: '#7dd3fc',
              opacity: 0.8,
              size: { value: 24, density: 5 },
              life: { count: 1, duration: 2 },
            },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost clicks every 2.5 seconds.
  let i = 0;
  stage.demo(2500, () => stage.ghost.click(stage.width * (0.25 + 0.5 * (i++ % 2)), stage.height * 0.5));
  stage.say("onClick mode: 'absorber'");
  return stage.dispose;
};

export default mount;
