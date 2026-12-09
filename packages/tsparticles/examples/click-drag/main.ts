// Click mode drag: grab a particle with the pointer and fling it
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Press on a particle, drag it and let go.' });
  const container = stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 16 : 40 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 8, max: 14 } },
          move: { enable: true, speed: 0.6, outModes: 'bounce' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onClick: { enable: true, mode: 'drag' } },
          // A released particle keeps the speed of the throw.
          modes: { drag: { preserveMomentum: true, momentumFactor: 0.05 } },
        },
      },
    }),
  );

  if (stage.preview) {
    // Cards have no pointer: the ghost presses on a particle, drags it across and lets go.
    // Particle positions are in device pixels; the ghost works in CSS pixels.
    stage.demo(3400, () => {
      const p = container.particles.filter(() => true)[0];
      if (!p) return;
      const ratio = container.retina.pixelRatio;
      const at = { x: p.getPosition().x / ratio, y: p.getPosition().y / ratio };
      void stage.ghost.drag(at, { x: stage.width - at.x, y: stage.height - at.y }, 1400);
    });
  }
  stage.say("onClick mode: 'drag'");
  return stage.dispose;
};

export default mount;
