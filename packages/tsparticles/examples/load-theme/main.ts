// Two named themes override the options; loadTheme(name) swaps them live
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Switch between the two themes.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: { color: '#0d1117' },
    particles: {
      number: { value: card ? 40 : 80 },
      move: { enable: true, speed: 1.5 },
      size: { value: { min: 2, max: 5 } },
    },
    themes: [
      {
        name: 'night',
        default: { value: true, mode: 'dark' },
        options: {
          background: { color: '#0d1117' },
          particles: { paint: { fill: { enable: true, color: { value: ['#e2e8f0', '#93c5fd'] } } } },
        },
      },
      {
        name: 'day',
        default: { value: false, mode: 'light' },
        options: {
          background: { color: '#fef3c7' },
          particles: { paint: { fill: { enable: true, color: { value: ['#b45309', '#ea580c'] } } } },
        },
      },
    ],
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  // loadTheme is added to the container by the themes plugin, so TypeScript does not know it.
  const themed = container as unknown as { loadTheme?: (name?: string) => Promise<void> };
  const use = async (name: string): Promise<void> => {
    await themed.loadTheme?.(name);
    stage.say(`loadTheme('${name}')`);
  };
  stage.button('night', () => void use('night'));
  stage.button('day', () => void use('day'));
  let flip = 0;
  stage.demo(2400, () => void use(++flip % 2 ? 'day' : 'night'));

  stage.say("container.loadTheme('night' | 'day')");
  return stage.dispose;
};

export default mount;
