// move.outModes decides what happens at the edge of the canvas
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a mode and watch what happens at the edge.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 20 : 40 },
      paint: { fill: { enable: true, color: { value: '#f0abfc' } } },
      size: { value: 5 },
      move: { enable: true, speed: 3, outModes: { default: 'bounce' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const modes = ['bounce', 'out', 'destroy', 'none'] as const;
  const use = (m: (typeof modes)[number]): void => {
    void container
      .reset({
        ...options,
        fullScreen: false,
        particles: { ...options.particles, move: { enable: true, speed: 3, outModes: { default: m } } },
      })
      .then(() => stage.say(`move.outModes.default: '${m}'`));
  };
  stage.select('default', { options: modes.map((m) => ({ value: m, label: m })), value: 'bounce', onChange: use });
  let n = 0;
  stage.demo(2600, () => use(modes[++n % 2] ?? 'bounce')); // cards alternate bounce and out

  stage.say("move.outModes.default: 'bounce'");
  return stage.dispose;
};

export default mount;
