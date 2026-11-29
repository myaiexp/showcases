// The position parameter: where a tween goes on the timeline
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("the position string places each tween: 0, \">\", \"<0.3\", \"-=0.4\", \"mark+=0.2\"");
  return stage.dispose;
};

export default mount;
