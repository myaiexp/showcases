// Tracks are not layers: z-index decides paint order, not data-track-index
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("track 0 in front of track 5: z-index decides");
  return stage.dispose;
};

export default mount;
