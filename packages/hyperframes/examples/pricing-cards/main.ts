// Pricing cards: one nested card composition placed three times with different variables
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import card from './card.html?raw';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  // The composition loads its cards by path; `files` serves card.html at that path.
  await stage.play(composition, { files: { 'compositions/card.html': card } });
  return stage.dispose;
};

export default mount;
