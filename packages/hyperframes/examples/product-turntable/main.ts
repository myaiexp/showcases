// Product turntable: plays composition.html, a three.js scene and GSAP titles on one clock
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  return stage.dispose;
};

export default mount;
