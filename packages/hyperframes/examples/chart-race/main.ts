// Bar chart race: plays composition.html, four years of data as one seekable timeline
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the scrubber backwards: every bar returns to its rank for that moment.' });
  await stage.play(composition);
  return stage.dispose;
};

export default mount;
