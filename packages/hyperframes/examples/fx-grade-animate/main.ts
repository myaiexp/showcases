// Animating a grade: plays composition.html
import type { Mount } from '@/types.ts';
import { paint } from '../../shared/media-paint.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/meadow.jpg': paint('meadow') } });
  if (!ctx.preview) stage.say('GSAP tweens the --hf-color-grading-* custom properties');
  return stage.dispose;
};

export default mount;
