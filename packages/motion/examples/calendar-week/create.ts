// Press and hold an empty slot: a 30-minute event pops in there
import { press } from 'motion';
import type { Cal, Ctx } from './ctx.ts';
import type { Grid } from './grid.ts';
import { HOLD, NEW_DUR, clampStart, minutesAt, yOf } from './logic.ts';

/**
 * One press() per day column, with `hold`. press() and `hold` are documented in press.md and the d.ts: the press
 * succeeds only once held that long, and a pointer that moves more than a few pixels first cancels it, so scrolling
 * the grid with a finger never creates an event.
 */
export function armCreate(ctx: Ctx, grid: Grid, cal: Cal, ppm: number): void {
  const ghost = document.createElement('div');
  ghost.className = 'cw-ghost';
  ghost.hidden = true;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.height = `${yOf(NEW_DUR, ppm)}px`;
  const hide = (): void => {
    ghost.hidden = true;
    ghost.style.setProperty('--p', '0');
  };
  ctx.live.onDispose(() => ghost.remove());

  ctx.scope.run(() => {
    grid.cols.forEach((col, day) => {
      press(
        col,
        (_el, e) => {
          // A press that lands on an event belongs to the event's own drag.
          if ((e.target as Element | null)?.closest('.cw-ev')) return;
          // A key press has no pointer: it takes the day's first free half hour.
          const keyboard = !e.clientX && !e.clientY;
          const at = minutesAt(e.clientY - col.getBoundingClientRect().top, ppm);
          const start = keyboard ? cal.freeStart() : clampStart(Math.floor(at / 15) * 15, NEW_DUR);
          ghost.style.top = `${yOf(start, ppm)}px`;
          ghost.style.setProperty('--p', '0');
          col.append(ghost);
          return {
            // Shown once the hold is under way, so the start of a touch scroll doesn't flash it.
            onHold: (progress) => {
              if (progress > 0) ghost.hidden = false;
              ghost.style.setProperty('--p', String(progress));
            },
            onActive: () => {
              hide();
              cal.make(day, start);
            },
            onComplete: hide,
          };
        },
        { hold: HOLD },
      );
    });
  });
}
