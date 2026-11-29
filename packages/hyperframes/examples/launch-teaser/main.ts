// Launch teaser: plays composition.html, three scenes and two shader transitions
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  stage.say('domain-warp at 2.8 s, light-leak at 5.9 s');
  return stage.dispose;
};

export default mount;
