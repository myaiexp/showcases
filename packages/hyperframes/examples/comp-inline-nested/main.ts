// Inline nested composition: a second composition written inside the first
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("dial: a nested composition with its own timeline");
  return stage.dispose;
};

export default mount;
