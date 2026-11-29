// Keyframes in one tween: a keyframes array through four waypoints
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("tl.to(el, { keyframes: [ … ] })");
  return stage.dispose;
};

export default mount;
