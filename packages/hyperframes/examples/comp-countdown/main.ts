// Chained countdown: each clip starts when the previous one ends
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("n3 → n2 → n1 → go: data-start names the previous clip");
  return stage.dispose;
};

export default mount;
