// One child file, three copies: the same file mounted three times at different times
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';
import pulse from './pulse.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { "compositions/pulse.html": pulse } });
  if (!ctx.preview) stage.say("three hosts, one pulse.html");
  return stage.dispose;
};

export default mount;
