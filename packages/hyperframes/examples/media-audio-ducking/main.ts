// Ducking with a volume lane: plays composition.html
import type { Mount } from '@/types.ts';
import { wav } from '../../shared/media-audio.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { 'assets/pad.wav': wav('pad', 6), 'assets/voice.wav': wav('voice', 6) } });
  if (!ctx.preview) stage.say('unmute in the player controls to hear the duck');
  return stage.dispose;
};

export default mount;
