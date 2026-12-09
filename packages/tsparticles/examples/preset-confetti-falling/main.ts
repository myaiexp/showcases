// preset 'confettiFalling' loaded by name with the scene's own element
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
  // Look the preset up by name. Everything else in the preset's options still applies.
  preset: 'confettiFalling',
  // Override one field: a fixed count instead of the preset's window-sized density.
  particles: { number: { value: card ? 50 : 150, density: { enable: false } } },
  interactivity: { detectsOn: 'canvas' }, // the presets listen on the window by default
  };
  stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );

  stage.say('preset: \'confettiFalling\'');
  return stage.dispose;
};

export default mount;
