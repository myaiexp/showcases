// Player events: every event the player fires, logged with its detail as the film plays
import type { Mount } from '@/types.ts';
import { button, log } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const EVENTS = ['ready', 'play', 'pause', 'timeupdate', 'ended', 'ratechange', 'volumechange', 'durationchange', 'resize', 'scenes', 'error'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  // once: no loop, so `ended` fires at the end of the film.
  const player = await stage.play(composition, { once: true });
  const write = log(stage, 10);
  let ticks = 0;

  for (const type of EVENTS) {
    stage.listen(player, type, (e) => {
      // timeupdate comes ~10 times a second: log every fifth one.
      if (type === 'timeupdate' && ticks++ % 5 !== 0) return;
      const detail = e.detail === undefined || e.detail === null ? '' : JSON.stringify(e.detail);
      write(`${type.padEnd(14)} ${detail}`);
      stage.say(`last event: ${type}`);
    });
  }

  button(stage, 'Pause', () => player.pause());
  button(stage, 'Play', () => player.play());
  button(stage, 'Rate 2×', () => {
    player.playbackRate = player.playbackRate === 2 ? 1 : 2;
  });
  button(stage, 'Toggle mute', () => {
    player.muted = !player.muted;
  });
  return stage.dispose;
};

export default mount;
