// Starting inside a child: data-playback-start offsets into the child timeline
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';
import ticker from './ticker.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { "compositions/ticker.html": ticker } });
  if (!ctx.preview) stage.say("data-playback-start=\"2\" shows the child from its second 2");
  return stage.dispose;
};

export default mount;
