// Relative start times: data-start by clip id, with + and - offsets
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("data-start=\"intro\", \"next + 0.5\", \"gap - 0.5\"");
  return stage.dispose;
};

export default mount;
