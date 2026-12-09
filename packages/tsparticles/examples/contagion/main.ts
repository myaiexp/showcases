// The infection plugin: a disease that passes between particles that come close
import { tsParticles, type Particle } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);

  const container = stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#0a0d12' },
        particles: {
          number: { value: stage.preview ? 70 : 160 },
          // Healthy particles are blue; an infection stage paints over this colour.
          paint: { fill: { enable: true, color: { value: '#5aa9ff' } } },
          size: { value: stage.preview ? 3 : 4 },
          move: { enable: true, speed: 1.4, outModes: 'bounce' },
        },
        infection: {
          enable: true,
          // Patients zero at startup.
          infections: 2,
          // After the last stage a particle is cured: blue again, and catchable again.
          cure: true,
          stages: [
            // Sick for 6 s: a neighbour within 8 px catches it with a small chance per frame.
            { color: { value: '#ff4d4d' }, radius: 8, rate: 0.08, duration: 6 },
            // Recovering for 6 s: still shown, no longer spreading.
            { color: { value: '#3ddc97' }, radius: 0, rate: 0, duration: 6 },
          ],
        },
      },
    }),
  );

  // The plugin keeps its state on each particle as particle.infection.
  type Patient = Particle & { infection?: { stage?: number } };
  const sick = (): number => container.particles.filter((p: Patient) => p.infection?.stage !== undefined).length;

  // An outbreak can burn out; a refresh starts a new one from fresh patients zero.
  const outbreak = (): void => void container.refresh();
  stage.button('New outbreak', outbreak);
  stage.every(1000, () => {
    const n = sick();
    stage.say(stage.preview ? `infected: ${n}` : `infected: ${n} · red spreads, green recovers, blue is healthy`);
    if (n === 0) outbreak();
  });
  return stage.dispose;
};

export default mount;
