// Karaoke captions: plays composition.html, word timings lit one by one over a drifting backdrop
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);
  return stage.dispose;
};

export default mount;
