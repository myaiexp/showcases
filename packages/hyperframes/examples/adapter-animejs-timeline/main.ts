// anime.js timeline: plays composition.html, a paused anime timeline registered on window.__hfAnime
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  if (!ctx.preview) stage.say('no GSAP here: the runtime seeks the anime timeline');
  return stage.dispose;
};

export default mount;
