// Hover mode parallax: big particles shift more than small ones
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: "Move the pointer left and right across the scene." });
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 40 : 80 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 1, max: 9 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 0.3, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'parallax' } },
          // offset = (pointer - centre) * radius / force, eased by smooth: a lower force shifts more.
          modes: { parallax: { force: 40, smooth: 12 } },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides across the scene.
  if (stage.preview) stage.ghost.wander(0.8);
  stage.say("onHover mode: 'parallax' (bigger = nearer)");
  return stage.dispose;
};

export default mount;
