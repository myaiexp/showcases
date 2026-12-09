// blend.mode composites every particle with a canvas composite operation
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a composite operation to see how overlaps are mixed.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    blend: { enable: true, mode: 'lighter' },
    particles: {
      number: { value: card ? 26 : 40 },
      paint: { fill: { enable: true, color: { value: ['#ff0040', '#00ff88', '#0066ff'] } } },
      opacity: { value: 0.6 },
      size: { value: { min: 18, max: 36 } },
      move: { enable: true, speed: 1.4, outModes: { default: 'bounce' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const modes = ['lighter', 'screen', 'multiply', 'overlay', 'difference', 'source-over'];
  const use = (mode: string): void => {
    (container.options['blend'] as { mode: string }).mode = mode;
    void container.refresh().then(() => stage.say(`blend.mode: '${mode}'`));
  };
  stage.select<string>('mode', {
    options: modes.map((m) => ({ value: m, label: m })),
    value: 'lighter',
    onChange: use,
  });
  let n = 0;
  stage.demo(2000, () => use(modes[++n % modes.length] ?? 'lighter'));

  stage.say("blend: { enable: true, mode: 'lighter' }");
  return stage.dispose;
};

export default mount;
