// Timelines inside a timeline: tl.add() of child timelines in one composition
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("tl.add(enter(card), i * 0.5)");
  return stage.dispose;
};

export default mount;
