// Minimal composition: a root, one clip and a paused timeline
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("one root, one clip, one timeline");
  return stage.dispose;
};

export default mount;
