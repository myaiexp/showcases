// Colour group: plays composition.html
import type { Mount } from '@/types.ts';
import { paint } from '../../shared/media-paint.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/a.jpg': paint('sunset'), 'assets/b.jpg': paint('meadow'), 'assets/c.jpg': paint('city') } });
  if (!ctx.preview) stage.say('one hf-color-group grade, one clip overrides it');
  return stage.dispose;
};

export default mount;
