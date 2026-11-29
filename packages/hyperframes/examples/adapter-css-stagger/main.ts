// CSS animation-delay stagger: plays composition.html
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say('letters staggered with calc(var(--i) * 0.09s)');
  return stage.dispose;
};

export default mount;
