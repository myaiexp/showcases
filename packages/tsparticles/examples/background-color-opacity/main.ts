// background.color painted at a chosen alpha over the scene
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the slider to fade the teal wash over the dark scene.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: { color: { value: '#0ea5e9' }, opacity: 0.35 },
    particles: {
      number: { value: card ? 35 : 70 },
      paint: { fill: { enable: true, color: { value: '#ffffff' } } },
      size: { value: { min: 1, max: 4 } },
      move: { enable: true, speed: 1.4 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const set = (a: number): void => {
    container.options.background.opacity = a;
    void container.refresh().then(() => stage.say(`background.opacity: ${a}`));
  };
  stage.slider('opacity', { min: 0, max: 1, step: 0.05, value: 0.35, onInput: set });
  const seq = [0.1, 0.5, 0.9, 0.3];
  let n = 0;
  stage.demo(1600, () => set(seq[n++ % seq.length] ?? 0.35));

  stage.say('background: { color, opacity }');
  return stage.dispose;
};

export default mount;
