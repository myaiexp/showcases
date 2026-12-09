// move.direction sends particles one of eight ways, or any way with none
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a direction.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 35 : 70 },
      paint: { fill: { enable: true, color: { value: '#7dd3fc' } } },
      size: { value: { min: 2, max: 5 } },
      move: { enable: true, speed: 2.5, direction: 'top-right', outModes: { default: 'out' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const dirs = [
    'none',
    'top',
    'top-right',
    'right',
    'bottom-right',
    'bottom',
    'bottom-left',
    'left',
    'top-left',
  ] as const;
  const use = (d: (typeof dirs)[number]): void => {
    container.options.particles.move.direction = d;
    void container.refresh().then(() => stage.say(`move.direction: '${d}'`));
  };
  stage.select('direction', { options: dirs.map((d) => ({ value: d, label: d })), value: 'top-right', onChange: use });
  let n = 2;
  stage.demo(2000, () => use(dirs[++n % dirs.length] ?? 'none'));

  stage.say("move: { direction: 'top-right' }");
  return stage.dispose;
};

export default mount;
