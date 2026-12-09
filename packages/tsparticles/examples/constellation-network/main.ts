// The classic network: linked particles, grab lines to the pointer, a click adds stars
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Hover to grab nearby stars; click to add more.' });

  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#060a16' },
        particles: {
          // A cap, so clicks can't grow the web forever: the oldest particles make room.
          number: { value: stage.preview ? 45 : 110, limit: { mode: 'delete', value: stage.preview ? 70 : 180 } },
          paint: { fill: { enable: true, color: { value: '#cfe3ff' } } },
          size: { value: { min: 1, max: 2.5 } },
          opacity: { value: { min: 0.4, max: 1 } },
          // Every pair closer than `distance` gets a line that fades with distance,
          // and three mutually linked particles fill a faint triangle.
          links: {
            enable: true,
            distance: stage.preview ? 70 : 130,
            color: '#7aa2ff',
            opacity: 0.35,
            width: 1,
            triangles: { enable: true, color: '#3b5bdb', opacity: 0.05 },
          },
          move: { enable: true, speed: 0.6, outModes: 'bounce' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'grab' }, onClick: { enable: true, mode: 'push' } },
          modes: {
            grab: { distance: stage.preview ? 110 : 190, links: { opacity: 0.8, color: '#ffd166' } },
            push: { quantity: 6 },
          },
        },
      },
    }),
  );

  if (stage.preview) {
    stage.ghost.wander(0.6);
    stage.demo(2500, () => stage.ghost.click(stage.width * (0.3 + Math.random() * 0.4), stage.height * 0.5));
  }
  stage.say('links + triangles, hover grab, click push');
  return stage.dispose;
};

export default mount;
