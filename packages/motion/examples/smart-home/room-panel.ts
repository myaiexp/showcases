// One room's tile (in the grid) and panel (dimmer, thermostat, blinds); both read the room's values
import { mapValue, styleEffect, type MotionValue } from 'motion';
import type { Ctx } from './ctx.ts';
import { buildBlinds } from './blinds.ts';
import { buildDimmer } from './dimmer.ts';
import { LOCK, ROOM_ICONS } from './icons.ts';
import { summary } from './model.ts';
import { buildThermostat } from './thermostat.ts';
import { bindLock, stateOf, type RoomValues } from './values.ts';

export interface RoomView {
  tile: HTMLButtonElement;
  panel: HTMLElement;
  back: HTMLButtonElement;
}

/** Builds a room's tile and panel. `radius` is the shared corner value every tile's border-radius follows. */
export function buildRoom(r: RoomValues, i: number, ctx: Ctx, radius: MotionValue<number>): RoomView {
  const { live } = ctx;
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'sh-tile';
  tile.dataset.i = String(i);
  tile.setAttribute('data-layout', '');
  tile.setAttribute('aria-label', r.def.name);
  tile.innerHTML = `
    <span class="sh-glow"></span>
    <span class="sh-tile-ic">${ROOM_ICONS[r.def.id]}</span>
    <span class="sh-tile-name">${r.def.name}</span>
    <span class="sh-tile-sum"></span>
    <span class="sh-tile-lock">${LOCK}</span>`;
  const sum = tile.querySelector<HTMLElement>('.sh-tile-sum')!;
  const glowOpacity = mapValue(r.light, [0, 1], [0, 0.9]);
  live.onDispose(styleEffect(tile.querySelector<HTMLElement>('.sh-glow')!, { opacity: glowOpacity }));
  live.onDispose(styleEffect(tile, { borderRadius: radius }));
  live.onDispose(() => glowOpacity.destroy());
  const text = (): void => {
    const next = summary(stateOf(r));
    if (sum.textContent !== next) sum.textContent = next;
  };
  live.onDispose(r.level.on('change', text));
  live.onDispose(r.temp.on('change', text));
  text();

  const panel = document.createElement('section');
  panel.className = 'sh-panel';
  panel.dataset.i = String(i);
  panel.setAttribute('aria-label', `${r.def.name} controls`);
  panel.innerHTML = `
    <header class="sh-ph">
      <button class="sh-back" type="button" aria-label="Back to all rooms">&lsaquo;</button>
      <h2>${r.def.name}</h2>
      <span class="sh-door">${LOCK}<span></span></span>
    </header>
    <div class="sh-ctl">
      <div class="sh-card sh-c-dim"></div>
      <div class="sh-card sh-c-th"></div>
      <div class="sh-card sh-c-bl"></div>
    </div>`;
  buildDimmer(panel.querySelector<HTMLElement>('.sh-c-dim')!, r, ctx);
  buildThermostat(panel.querySelector<HTMLElement>('.sh-c-th')!, r, ctx);
  buildBlinds(panel.querySelector<HTMLElement>('.sh-c-bl')!, r, ctx);

  const door = panel.querySelector<HTMLElement>('.sh-door')!;
  const doorText = door.querySelector<HTMLElement>('span')!;
  bindLock(r, [tile.querySelector('.sh-tile-lock .sh-lock')!, door.querySelector('.sh-lock')!], live);
  live.onDispose(r.lock.on('change', (v) => (doorText.textContent = v < 0.5 ? 'Door locked' : 'Door open')));
  doorText.textContent = r.locked ? 'Door locked' : 'Door open';

  return { tile, panel, back: panel.querySelector<HTMLButtonElement>('.sh-back')! };
}
