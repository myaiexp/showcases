// Full-view transport bar for a story: play/pause, restart and a time scrubber
import type { IPlayer, IStory, IStoryDSL } from '@visactor/vstory';
import { h } from '@/ui/dom.ts';

/** The pair the stage is playing now, and the DSL it rebuilds from. */
export interface Live {
  story: IStory;
  player: IPlayer;
  dsl: IStoryDSL | null;
}

interface Timers {
  every(ms: number, fn: () => void): void;
}

/**
 * Wires the bar to whatever pair `live()` returns, which changes every loop. Restart and a
 * backwards seek call `restart()` (a fresh story); play() on a played story would reset it.
 */
export function wireTransport(bar: HTMLElement, timers: Timers, live: () => Live | null, restart: () => void): void {
  const toggle = h('button', { class: 'btn', type: 'button' }, 'Pause');
  const again = h('button', { class: 'btn', type: 'button' }, 'Restart');
  const scrub = h('input', { type: 'range', min: '0', max: '1000', step: '1', value: '0' });
  const time = h('output', {}, '0.0 s');
  bar.append(toggle, again, scrub, time);

  let dragging = false;
  let pending = -1;
  const label = (): void => {
    toggle.textContent = live()?.player.state === 'playing' ? 'Pause' : 'Play';
  };
  toggle.addEventListener('click', () => {
    const player = live()?.player;
    if (!player) return;
    if (player.state === 'playing') player.pause();
    else if (player.state === 'paused') player.resume();
    else restart();
    label();
  });
  again.addEventListener('click', () => {
    restart();
    label();
  });
  scrub.addEventListener('pointerdown', () => {
    dragging = true;
    live()?.player.pause();
    label();
  });
  scrub.addEventListener('pointerup', () => (dragging = false));
  scrub.addEventListener('input', () => {
    const player = live()?.player;
    if (!player) return;
    player.pause();
    if (pending < 0) {
      requestAnimationFrame(() => {
        seek(pending, live, restart);
        pending = -1;
        label();
      });
    }
    pending = (scrub.valueAsNumber / 1000) * player.totalTime;
  });
  timers.every(100, () => {
    const player = live()?.player;
    if (!player) return;
    const total = player.totalTime || 1;
    if (!dragging) scrub.value = String(Math.round((Math.min(player.currentTime, total) / total) * 1000));
    time.textContent = `${(Math.min(player.currentTime, total) / 1000).toFixed(1)} / ${(total / 1000).toFixed(1)} s`;
    label();
  });
}

/**
 * tickTo(t) applies every action that starts before t at once, and each one's animation then
 * starts at t, so one long jump lands mid-animation. Seeking steps forward in 30 ms, the way
 * playback reaches t; seeking backwards starts from a fresh story first.
 */
function seek(t: number, live: () => Live | null, restart: () => void): void {
  let player = live()?.player;
  if (!player) return;
  let from = player.currentTime;
  if (t < from) {
    restart();
    player = live()!.player;
    player.pause();
    from = 0;
  }
  for (let x = from + 30; x < t; x += 30) player.tickTo(x);
  player.tickTo(t);
}
