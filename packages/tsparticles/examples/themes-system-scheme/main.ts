// themes with default.mode dark or light and auto, chosen by prefers-color-scheme
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: { color: '#0d1117' },
    particles: {
      number: { value: card ? 35 : 70 },
      size: { value: { min: 2, max: 5 } },
      move: { enable: true, speed: 1.5 },
    },
    themes: [
      {
        name: 'dark-scheme',
        default: { value: true, mode: 'dark', auto: true },
        options: {
          background: { color: '#0d1117' },
          particles: { paint: { fill: { enable: true, color: { value: '#e6edf3' } } } },
        },
      },
      {
        name: 'light-scheme',
        default: { value: true, mode: 'light', auto: true },
        options: {
          background: { color: '#f6f8fa' },
          particles: { paint: { fill: { enable: true, color: { value: '#24292f' } } } },
        },
      },
    ],
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  stage.say(`prefers-color-scheme: ${dark ? 'dark' : 'light'}`);

  stage.say("themes: [{ default: { mode: 'dark' | 'light', auto: true } }]");
  return stage.dispose;
};

export default mount;
