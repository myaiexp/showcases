// A custom particle updater that scales every particle on its own sine wave
import type { IDelta, Particle } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { freshEngine } from '../../shared/fresh-engine.ts';
import { createStage } from '../../shared/stage.ts';

const phases = new WeakMap<Particle, number>();

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The page's engine closed registration on its first load, so this example gets its own.
  const engine = await freshEngine();
  // An updater runs on every particle every frame: init once, then update with the delta.
  await engine.pluginManager.register((e) => {
    e.pluginManager.addParticleUpdater('breathe', () =>
      Promise.resolve({
        init(particle: Particle) {
          phases.set(particle, Math.random() * Math.PI * 2);
        },
        isEnabled: () => true,
        update(particle: Particle, delta: IDelta) {
          // delta.value is milliseconds since the last frame.
          const phase = (phases.get(particle) ?? 0) + delta.value * 0.003;
          phases.set(particle, phase);
          particle.size.value = particle.size.max * (0.55 + 0.45 * Math.sin(phase));
        },
      }),
    );
  });
  stage.own(
    await engine.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#07101a' },
        particles: {
          number: { value: stage.preview ? 30 : 70 },
          paint: { fill: { enable: true, color: { value: ['#48cae4', '#90e0ef', '#ade8f4'] } } },
          size: { value: { min: 4, max: stage.preview ? 10 : 16 } },
          opacity: { value: 0.75 },
          move: { enable: true, speed: 0.5, outModes: 'bounce' },
        },
      },
    }),
  );

  stage.say("addParticleUpdater('breathe', …): init + update per frame");
  return stage.dispose;
};

export default mount;
