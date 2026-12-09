// modes.attract.easing picks the curve of the pull toward the pointer
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer over the scene; pick another easing curve.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles
  // The whole option set, built for one easing name so the select can reload it.
  const build = (easing: string): ISourceOptions => ({
    particles: {
      number: { value: card ? 40 : 90 },
      paint: { fill: { enable: true, color: { value: '#7dd3fc' } } },
      size: { value: 3 },
      move: { enable: true, speed: 1.2, outModes: { default: 'bounce' } },
    },
    interactivity: {
      detectsOn: 'canvas',
      events: { onHover: { enable: true, mode: 'attract' } },
      modes: {
        attract: {
          distance: 130,
          duration: 0.4,
          easing,
          factor: 0.6,
          maxSpeed: 20,
          speed: 1,
          restore: { enable: true, delay: 0, speed: 0.05, follow: true },
        },
      },
    },
  });

  const options: ISourceOptions = {
    ...build('ease-out-quad'),
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const names = [
    'ease-out-quad',
    'ease-out-back',
    'ease-out-bounce',
    'ease-out-elastic',
    'ease-in-out-sine',
    'ease-out-expo',
  ];
  const use = (e: string): void => {
    void container.reset({ ...build(e), fullScreen: false }).then(() => stage.say(`modes.attract.easing: '${e}'`));
  };
  stage.select('easing', {
    options: names.map((n) => ({ value: n, label: n })),
    value: 'ease-out-quad',
    onChange: use,
  });
  if (stage.preview) stage.ghost.wander(0.7);

  stage.say("modes.attract.easing: 'ease-out-quad'");
  return stage.dispose;
};

export default mount;
