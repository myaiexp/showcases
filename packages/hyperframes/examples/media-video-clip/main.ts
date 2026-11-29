// Trim a video clip: plays composition.html around a <video> recorded in code (canvas.captureStream + MediaRecorder)
import type { Mount } from '@/types.ts';
import { playClip } from '../../shared/media-clip.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await playClip(stage, ctx, composition, { seconds: 4 });
  if (!ctx.preview) stage.say('video: data-media-start trims, data-duration sets the slot');
  return stage.dispose;
};

export default mount;
