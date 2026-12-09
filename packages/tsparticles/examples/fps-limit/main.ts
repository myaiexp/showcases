// fpsLimit caps how many frames per second the container draws
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the limit from 5 up to 60 frames per second.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    fpsLimit: 8,
    particles: {
      number: { value: card ? 20 : 40 },
      paint: { fill: { enable: true, color: { value: '#f472b6' } } },
      size: { value: 5 },
      move: { enable: true, speed: 5, direction: 'right', straight: true, outModes: { default: 'out' } },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const set = (v: number): void => {
    container.options.fpsLimit = v;
    void container.refresh().then(() => stage.say(`fpsLimit: ${v}`));
  };
  stage.slider('fpsLimit', { min: 5, max: 60, step: 5, value: 8, onInput: set });
  const seq = [8, 30, 15, 60];
  let n = 0;
  stage.demo(2200, () => set(seq[n++ % seq.length] ?? 8));

  stage.say('fpsLimit: 8');
  return stage.dispose;
};

export default mount;
