// Playback rate: the playback-rate attribute and the playbackRate property, from 0.25× to 4×
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const RATES = ['0.25', '0.5', '1', '1.5', '2', '4'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  // The attribute sets the starting rate; the property changes it while playing.
  const player = await stage.play(composition, { attrs: { 'playback-rate': '0.5' } });
  select(stage, 'playbackRate', RATES, (v) => (player.playbackRate = Number(v)), '0.5');
  stage.listen(player, 'ratechange', () => stage.say(`playbackRate ${player.playbackRate}×`));
  stage.say('playbackRate 0.5×');

  // A card cycles through the rates.
  if (stage.preview) {
    let i = 2;
    stage.every(2000, () => {
      player.playbackRate = Number(RATES[i++ % RATES.length]);
    });
  }
  return stage.dispose;
};

export default mount;
