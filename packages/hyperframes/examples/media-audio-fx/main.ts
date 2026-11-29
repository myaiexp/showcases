// Audio effects chain: plays composition.html
import type { Mount } from '@/types.ts';
import { wav } from '../../shared/media-audio.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/arp.wav': wav('arp', 6) } });
  if (!ctx.preview) stage.say('unmute in the player controls to hear the filter sweep');
  return stage.dispose;
};

export default mount;
