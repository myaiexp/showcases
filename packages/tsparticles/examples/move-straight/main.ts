// move.straight stops particles from wandering off their heading
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Toggle straight and watch the paths.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 60 },
      paint: { fill: { enable: true, color: { value: '#86efac' } } },
      size: { value: 3 },
      move: {
        enable: true,
        direction: 'right',
        speed: 3,
        straight: false,
        random: true,
        vibrate: false,
        outModes: { default: 'out' },
      },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const use = (on: boolean): void => {
    container.options.particles.move.straight = on;
    void container.refresh().then(() => stage.say(`move.straight: ${on}`));
  };
  stage.toggle('straight', { checked: false, onChange: use });
  let on = false;
  stage.demo(2500, () => {
    on = !on;
    use(on);
  });

  stage.say('move: { straight: false }');
  return stage.dispose;
};

export default mount;
