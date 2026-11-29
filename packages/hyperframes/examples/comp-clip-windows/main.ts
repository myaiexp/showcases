// Clip windows: clips visible only inside their data-start / data-duration
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("visibility comes from data-start and data-duration, not from script");
  return stage.dispose;
};

export default mount;
