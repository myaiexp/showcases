// Attach to an existing timeline: plays composition.html
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say('the timeline is built first, then init({ timeline }) adds cinematic-zoom');
  return stage.dispose;
};

export default mount;
