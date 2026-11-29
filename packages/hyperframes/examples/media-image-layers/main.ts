// Layered images: plays composition.html
import type { Mount } from '@/types.ts';
import { paint } from '../../shared/media-paint.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/sunset.jpg': paint('sunset'), 'assets/city.jpg': paint('city'), 'assets/meadow.jpg': paint('meadow'), 'assets/poster.jpg': paint('poster') } });
  if (!ctx.preview) stage.say('wrappers carry the motion, z-index the stacking');
  return stage.dispose;
};

export default mount;
