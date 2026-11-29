// Crop and fit: plays composition.html
import type { Mount } from '@/types.ts';
import { paint } from '../../shared/media-paint.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/pic.jpg': paint('sunset') } });
  if (!ctx.preview) stage.say('object-fit and object-position crop a picture');
  return stage.dispose;
};

export default mount;
