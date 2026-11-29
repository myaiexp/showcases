// A paused timeline under the composition id: the GSAP contract
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("window.__timelines[\"launch\"] matches data-composition-id=\"launch\"");
  return stage.dispose;
};

export default mount;
