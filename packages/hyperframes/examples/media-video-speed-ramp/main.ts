// Speed ramp: plays composition.html around a <video> recorded in code (canvas.captureStream + MediaRecorder)
import type { Mount } from '@/types.ts';
import { playClip } from '../../shared/media-clip.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await playClip(stage, ctx, composition, { seconds: 6 });
  if (!ctx.preview) stage.say('a rate lane in data-automation: 1x, then 2.5x, then 0.5x');
  return stage.dispose;
};

export default mount;
