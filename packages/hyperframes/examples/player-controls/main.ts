// Controls: toggle the controls bar, click-to-play and the fullscreen button at run time
import type { Mount } from '@/types.ts';
import { checkbox } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the film to play or pause it, unless click-to-play is off.' });
  const player = await stage.play(composition);

  // `controls` can be added or removed at any time; the bar follows the playback state.
  checkbox(stage, 'controls', true, (on) => player.toggleAttribute('controls', on));
  checkbox(stage, 'disable-click-to-play', false, (on) => (player.disableClickToPlay = on));
  checkbox(stage, 'disable-fullscreen', false, (on) => (player.disableFullscreen = on));

  // A card shows the bar coming and going.
  if (stage.preview) stage.every(1500, () => player.toggleAttribute('controls'));
  return stage.dispose;
};

export default mount;
