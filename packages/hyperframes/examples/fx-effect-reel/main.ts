// Media effects reel: plays composition.html
import type { Mount } from '@/types.ts';
import { paint } from '../../shared/media-paint.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/poster.jpg': paint('poster'), 'assets/meadow.jpg': paint('meadow'), 'assets/city.jpg': paint('city'), 'assets/sunset.jpg': paint('sunset') } });
  if (!ctx.preview) stage.say('effects live in the effects section of data-color-grading');
  return stage.dispose;
};

export default mount;
