// Click attract with the restore options that bring particles home afterwards
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click to pull particles in; they drift back.' });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 60 : 130 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          move: { enable: true, speed: 0.3, outModes: 'bounce' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'attract' } },
          modes: {
            attract: {
              distance: 260,
              duration: 0.8,
              speed: 4,
              factor: 1,
              easing: 'ease-out-quad',
              // Walk back to the starting point, 0.5s after the pull ends.
              restore: { enable: true, delay: 0.5, speed: 1, follow: false },
            },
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
  stage.say('modes.attract.restore: { enable, delay, speed }');
  return stage.dispose;
};

export default mount;
