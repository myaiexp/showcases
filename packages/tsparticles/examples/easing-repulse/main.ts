// modes.repulse.easing shapes how particles are pushed from the pointer
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer through the particles.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles
  // The whole option set, built for one easing name so the select can reload it.
  const build = (easing: string): ISourceOptions => ({
    particles: {
      number: { value: card ? 45 : 100 },
      paint: { fill: { enable: true, color: { value: '#fda4af' } } },
      size: { value: 3 },
      move: { enable: true, speed: 1, outModes: { default: 'out' } },
    },
    interactivity: {
      detectsOn: 'canvas',
      events: { onHover: { enable: true, mode: 'repulse' } },
      modes: { repulse: { distance: 90, duration: 0.6, easing, factor: 1.2, maxSpeed: 25, speed: 1 } },
    },
  });

  const options: ISourceOptions = {
    ...build('ease-out-elastic'),
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const names = [
    'ease-out-elastic',
    'ease-out-back',
    'ease-in-out-cubic',
    'ease-out-linear',
    'ease-out-sine',
    'ease-out-bounce',
  ];
  const use = (e: string): void => {
    void container.reset({ ...build(e), fullScreen: false }).then(() => stage.say(`modes.repulse.easing: '${e}'`));
  };
  stage.select('easing', {
    options: names.map((n) => ({ value: n, label: n })),
    value: 'ease-out-elastic',
    onChange: use,
  });
  if (stage.preview) stage.ghost.wander(0.7);

  stage.say("modes.repulse.easing: 'ease-out-elastic'");
  return stage.dispose;
};

export default mount;
