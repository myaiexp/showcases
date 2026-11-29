// Finite repeats: repeat: 5 instead of repeat: -1
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("repeat: 5, not -1: the timeline has an end");
  return stage.dispose;
};

export default mount;
