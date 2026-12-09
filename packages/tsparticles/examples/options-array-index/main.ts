// load() takes an array of option sets and an index that picks one
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick which entry of the options array is loaded.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles
  const sets: ISourceOptions[] = [
    {
      particles: {
        number: { value: card ? 30 : 50 },
        paint: { fill: { enable: true, color: { value: '#7dd3fc' } } },
        move: { enable: true, speed: 1.5, direction: 'top' },
      },
    },
    {
      particles: {
        number: { value: card ? 30 : 50 },
        paint: { fill: { enable: true, color: { value: '#f9a8d4' } } },
        move: { enable: true, speed: 1.5, direction: 'bottom' },
      },
    },
    {
      particles: {
        number: { value: card ? 30 : 50 },
        paint: { fill: { enable: true, color: { value: '#bef264' } } },
        move: { enable: true, speed: 4, direction: 'none', random: true },
      },
    },
  ];
  let index = 0;

  const options: ISourceOptions = {
    ...sets[index],
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.say('index: 0 (blue, rising)');
  const pick = async (i: number): Promise<void> => {
    index = i;
    await container.reset({ ...sets[i], fullScreen: false });
    stage.say(`index: ${i} (${['blue, rising', 'pink, falling', 'green, wild'][i]})`);
  };
  stage.select<number>('index', {
    options: [
      { value: 0, label: '0' },
      { value: 1, label: '1' },
      { value: 2, label: '2' },
    ],
    value: 0,
    onChange: (i) => void pick(i),
  });
  let step = 0;
  stage.demo(2200, () => void pick(++step % 3));

  stage.say('load({ options: [a, b, c], index })');
  return stage.dispose;
};

export default mount;
