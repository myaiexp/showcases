// preset 'bubbles' loaded by name with the scene's own element
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
  // Look the preset up by name. Everything else in the preset's options still applies.
  preset: 'bubbles',
  // The preset waits five seconds before its first burst; shorten the wait.
  emitters: [{ direction: 'top', position: { y: 100 }, life: { duration: 3, delay: 1, count: 0 } }],
  interactivity: { detectsOn: 'canvas' }, // the presets listen on the window by default
  };
  stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );

  stage.say('preset: \'bubbles\'');
  return stage.dispose;
};

export default mount;
