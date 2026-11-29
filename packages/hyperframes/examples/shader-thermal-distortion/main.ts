// Thermal distortion transition: plays composition.html, two scenes joined by the "thermal-distortion" shader
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say('thermal-distortion at 2.4 s, 0.8 s long');
  return stage.dispose;
};

export default mount;
