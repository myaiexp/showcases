// duration ends the effect after some seconds and destroys the container; reload to repeat
import { tsParticles, type Container, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'The effect lasts 3 seconds, then the container destroys itself; Restart loads a new one.' });
  const card = stage.preview;

  const options: ISourceOptions = {
    // Seconds the container lives. When it runs out the container destroys itself.
    duration: 3,
    particles: {
      number: { value: card ? 40 : 80 },
      paint: { fill: { enable: true, color: { value: ['#facc15', '#fb923c'] } } },
      size: { value: { min: 2, max: 5 } },
      move: { enable: true, speed: { min: 2, max: 6 }, outModes: { default: 'bounce' } },
    },
  };

  let live: Container | undefined;
  const start = async (): Promise<void> => {
    live?.destroy();
    live = stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));
    stage.say('duration: 3 (seconds): running');
  };
  await start();

  // Once the duration is over the container is destroyed: say so, and load again after a pause.
  let waited = 0;
  stage.every(250, () => {
    if (!live?.destroyed) return;
    stage.say('duration over: the container destroyed itself');
    waited += 250;
    if (stage.preview && waited >= 1500) {
      waited = 0;
      void start();
    }
  });
  stage.button('Restart', () => {
    waited = 0;
    void start();
  });
  return stage.dispose;
};

export default mount;
