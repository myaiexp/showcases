// Load the font before measuring: document.fonts.load and async registration
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("fonts.load, then measure, then register the timeline");
  return stage.dispose;
};

export default mount;
