// Colour grading presets: plays composition.html
import type { Mount } from '@/types.ts';
import { paint } from '../../shared/media-paint.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/sunset.jpg': paint('sunset') } });
  if (!ctx.preview) stage.say('the same pixels, five grades');
  return stage.dispose;
};

export default mount;
