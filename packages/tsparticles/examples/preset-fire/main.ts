// preset 'fire' loaded by name with the scene's own element
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click to add flames.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
  // Look the preset up by name. Everything else in the preset's options still applies.
  preset: 'fire',
  interactivity: { detectsOn: 'canvas' }, // the presets listen on the window by default
  };
  stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  // Cards have no pointer: the ghost clicks at a new place now and then.
  let n = 0;
  stage.demo(900, () => stage.ghost.click(50 + ((n++ * 83) % 180), 60 + ((n * 37) % 100)));

  stage.say('preset: \'fire\'');
  return stage.dispose;
};

export default mount;
