// Stagger from the centre and the edges: stagger with grid and from
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("stagger: { grid, amount, from }");
  return stage.dispose;
};

export default mount;
