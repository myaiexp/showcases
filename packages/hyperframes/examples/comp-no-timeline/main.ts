// A static nested composition: data-no-timeline for a composition without a timeline
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("data-no-timeline: nothing to wait for");
  return stage.dispose;
};

export default mount;
