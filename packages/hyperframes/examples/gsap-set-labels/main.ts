// Labels and set(): addLabel, set and label-relative positions
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("addLabel + set(): the theme changes at each label");
  return stage.dispose;
};

export default mount;
