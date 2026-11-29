// Nested composition from a file: data-composition-src loads a template file
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';
import lowerThird from './lower-third.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { "compositions/lower-third.html": lowerThird } });
  if (!ctx.preview) stage.say("compositions/lower-third.html, mounted at 1 s");
  return stage.dispose;
};

export default mount;
