// preset 'confettiParade' loaded by name with the scene's own element
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    // Look the preset up by name. Everything else in the preset's options still applies.
    preset: 'confettiParade',
    interactivity: { detectsOn: 'canvas' }, // the presets listen on the window by default
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );

  // The preset fires its burst once at load: cards fire it again from time to time.
  if (stage.preview) stage.demo(3200, () => void container.refresh());
  stage.say("preset: 'confettiParade'");
  return stage.dispose;
};

export default mount;
