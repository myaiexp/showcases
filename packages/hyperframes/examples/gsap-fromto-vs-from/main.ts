// from() against fromTo(): a chained hop written both ways
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say("from(): end read at build time. fromTo(): end written down. Scrub to compare.");
  return stage.dispose;
};

export default mount;
