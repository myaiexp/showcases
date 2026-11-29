// Vertical story: plays a 1080 × 1920 composition; the player keeps its portrait shape
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { width: 360 });
  // `size` sets the player's width/height attributes, which give it the composition's aspect ratio.
  await stage.play(composition, { size: [1080, 1920] });
  return stage.dispose;
};

export default mount;
