// VFX chain: fractal noise: plays composition.html
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say('per-pixel WebGL2 noise, evolution tweened as a CSS variable');
  return stage.dispose;
};

export default mount;
