// Hover grabs and click pushes: the two events work side by side
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer, and click to add particles.' });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 30 : 60 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: {
            onHover: { enable: true, mode: 'grab' },
            onClick: { enable: true, mode: 'push' },
          },
          modes: {
            grab: { distance: 150, links: { opacity: 0.6 } },
            push: { quantity: 4 },
          },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost wanders and clicks now and then.
  if (stage.preview) {
    stage.ghost.wander(0.8);
    stage.every(1500, () => stage.ghost.click(stage.width * Math.random(), stage.height * Math.random()));
  }
  stage.say("onHover 'grab' + onClick 'push'");
  return stage.dispose;
};

export default mount;
