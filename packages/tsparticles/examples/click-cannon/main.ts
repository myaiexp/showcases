// Click mode cannon: drag back and release to fire a burst
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Press, drag away from the target and release to fire.' });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: 0 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          move: {
            enable: true,
            speed: 3,
            gravity: { enable: true, acceleration: 6 },
            outModes: { default: 'bounce', top: 'none' },
          },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'cannon' } },
          modes: {
            cannon: {
              spread: 30, // degrees of fan around the shot direction
              velocityFactor: 0.12, // drag length to speed
              minParticles: 10,
              maxParticles: 40,
              maxDragDistance: 140,
              drawVector: true,
              vectorColor: '#fde68a',
            },
          },
        },
      },
    }),
  );

  if (stage.preview) {
    // Cards have no pointer: the ghost presses, pulls back from the target and releases.
    stage.demo(3400, () => {
      void stage.ghost.drag(
        { x: stage.width * 0.25, y: stage.height * 0.8 },
        { x: stage.width * 0.05, y: stage.height * 0.95 },
        1400,
      );
    });
  }
  stage.say("onClick mode: 'cannon'");
  return stage.dispose;
};

export default mount;
