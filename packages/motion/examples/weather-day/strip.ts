// The hourly strip: draggable with momentum, its x drives the hour, a fixed lens marks the hour in view
import { drag, mapValue, press, stagger, styleEffect } from 'motion';
import type { Live } from '../../shared/live.ts';
import { conditionOf } from './forecast.ts';
import { iconFor } from './icons.ts';
import { CELL, LAST_HOUR, offsetFromHour, snapOffset, sunAt } from './logic.ts';
import type { State } from './state.ts';

export interface Strip {
  /** Writes city `i`'s forecast into the cells, with a staggered rise when `rise`. */
  fill(city: number, rise: boolean): void;
  /** Runs the gestures; call inside the piece's one scopeMotion. */
  gestures(): void;
  /** Glides the strip so `hour` sits under the lens. */
  goTo(hour: number): void;
}

const SPRING = { type: 'spring', visualDuration: 0.5, bounce: 0.12 } as const;

export function buildStrip(host: HTMLElement, s: State, live: Live): Strip {
  host.innerHTML = `<div class="wd-lens"></div><div class="wd-track"></div>`;
  const track = host.querySelector<HTMLElement>('.wd-track')!;
  const lens = host.querySelector<HTMLElement>('.wd-lens')!;
  const cells = Array.from({ length: LAST_HOUR + 1 }, (_, h) => {
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'wd-cell';
    c.setAttribute('aria-label', `${h}:00`);
    c.innerHTML = `<span class="wd-ch">${h}</span><span class="wd-ci"></span><span class="wd-ct"></span>`;
    track.append(c);
    return c;
  });
  const icons = cells.map((c) => c.querySelector<HTMLElement>('.wd-ci')!);
  const temps = cells.map((c) => c.querySelector<HTMLElement>('.wd-ct')!);

  // Bind x before drag(): the gesture then moves our motion value, and the hour follows it.
  live.onDispose(styleEffect(track, { x: s.stripX }));
  const accent = mapValue(s.hour, [0, 5.5, 7, 12, 18, 20, 23], ['#8fa3ff', '#8fa3ff', '#ffb27a', '#ffe27a', '#ffa070', '#b79bff', '#8fa3ff']);
  live.onDispose(() => accent.destroy());
  live.onDispose(styleEffect(lens, { borderColor: accent }));

  let now = -1;
  const mark = (): void => {
    const h = Math.round(s.hour.get());
    if (h === now) return;
    cells[now]?.classList.remove('is-now');
    cells[h]!.classList.add('is-now');
    now = h;
  };
  live.onDispose(s.hour.on('change', mark));
  mark();

  const goTo = (hour: number): void => void live.slot('strip:x').animate(s.stripX, offsetFromHour(hour), SPRING);
  const snap = (): void => {
    const to = snapOffset(s.stripX.get());
    if (Math.abs(to - s.stripX.get()) > 0.5) live.slot('strip:x').animate(s.stripX, to, { type: 'spring', visualDuration: 0.3, bounce: 0.1 });
  };

  return {
    goTo,
    fill(city, rise) {
      const f = s.world.cur[city]!;
      f.forEach((hr, h) => {
        icons[h]!.innerHTML = iconFor(conditionOf(hr.cover, hr.rain), sunAt(h + 0.5).elevation < 0);
        temps[h]!.textContent = `${Math.round(hr.temp)}°`;
      });
      // The rise runs through live, in one slot: a refresh during a rise replaces it instead of piling on.
      if (rise) live.slot('strip:rise').animate(cells, { opacity: [0, 1], y: [16, 0] }, { type: 'spring', visualDuration: 0.4, bounce: 0.25, delay: stagger(0.022) });
    },
    gestures() {
      drag(track, {
        axis: 'x',
        constraints: { left: -LAST_HOUR * CELL, right: 0 },
        elastic: 0.25,
        transition: { power: 0.55, timeConstant: 280, bounceStiffness: 320, bounceDamping: 30 },
        // The coast eases to a stop between hours; settle it on the nearest one.
        onEnd: (_e, info) => {
          if (Math.abs(info.velocity.x) < 60) snap();
        },
        onTransitionEnd: snap,
      });
      // A tap on an hour glides to it; press only succeeds when the pointer did not travel, so a drag never taps.
      press(cells, (element) => (_e, info) => {
        if (info.success) goTo(cells.indexOf(element as HTMLButtonElement));
      });
    },
  };
}
