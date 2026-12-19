// The time grid: heads, hour gutter, day columns, agenda list, now-line
import { motionValue, styleEffect } from 'motion';
import type { Live } from '../../shared/live.ts';
import { TODAY } from './data.ts';
import { DAYS, LONG_DAYS, dateOf, fmtHour, fmtTime, yOf } from './logic.ts';

export interface Grid {
  scroller: HTMLElement;
  /** The element whose top edge is midnight. */
  body: HTMLElement;
  heads: HTMLElement[];
  cols: HTMLElement[];
  agenda: HTMLElement;
  /** Moves the now-line to `min`, gliding over `seconds`. */
  now(min: number, seconds: number): void;
}

export function buildGrid(live: Live, scroller: HTMLElement, ppm: number): Grid {
  const hours = Array.from({ length: 23 }, (_, i) => `<i style="top:${yOf((i + 1) * 60, ppm)}px">${fmtHour(i + 1)}</i>`).join('');
  const heads = DAYS.map(
    (d, i) => `<button type="button" class="cw-head"${i === TODAY ? ' data-today' : ''} data-day="${i}" aria-label="Open ${LONG_DAYS[i]} ${dateOf(i)}"><span>${d}</span><b>${dateOf(i)}</b></button>`,
  ).join('');
  const cols = DAYS.map((_, i) => `<div class="cw-col" data-day="${i}" aria-label="${LONG_DAYS[i]}: hold on an empty slot to add an event"></div>`).join('');
  scroller.innerHTML = `
    <div class="cw-heads"><span class="cw-corner"></span>${heads}</div>
    <div class="cw-grid" style="height:${yOf(1440, ppm)}px"><div class="cw-hours" aria-hidden="true">${hours}</div>${cols}</div>
    <div class="cw-agenda" role="list" aria-label="Agenda"></div>`;
  const q = <T extends HTMLElement>(s: string): T => scroller.querySelector<T>(s)!;
  const grid: Grid = {
    scroller,
    body: q('.cw-grid'),
    heads: [...scroller.querySelectorAll<HTMLElement>('.cw-head')],
    cols: [...scroller.querySelectorAll<HTMLElement>('.cw-col')],
    agenda: q('.cw-agenda'),
    now: () => undefined,
  };

  // The now-line sits in today's column, its top riding a motion value that glides between ticks.
  const line = document.createElement('div');
  line.className = 'cw-now';
  line.innerHTML = '<span></span>';
  grid.cols[TODAY]!.append(line);
  const label = line.firstElementChild as HTMLElement;
  const y = motionValue(0);
  live.onDispose(styleEffect(line, { y }));
  live.onDispose(() => y.destroy());
  let last = -1;
  grid.now = (min, seconds) => {
    label.textContent = fmtTime(min);
    const jump = last < 0 || min < last || seconds <= 0;
    last = min;
    if (jump) {
      y.jump(yOf(min, ppm));
    } else {
      live.slot('now:y').animate(y, yOf(min, ppm), { duration: seconds, ease: 'linear' });
    }
  };
  return grid;
}
