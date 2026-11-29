// Host shorter or longer than the child: a short host cuts, a long host holds
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';
import meter from './meter.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition, { files: { "compositions/meter.html": meter } });
  if (!ctx.preview) stage.say("host data-duration sets the visible window: shorter cuts, longer holds");
  return stage.dispose;
};

export default mount;
