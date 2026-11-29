// Crossfading scenes: overlapping scenes with data-start="id - 0.5"
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("scenes overlap by 0.5 s: data-start=\"plan - 0.5\"");
  return stage.dispose;
};

export default mount;
