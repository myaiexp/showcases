// The pager: three city panels in a row you swipe (release projected with velocity), and dots with a shared layout id
import { drag, motionValue, press, styleEffect, type MotionValue } from 'motion';
import type { Live } from '../../shared/live.ts';
import { CITIES } from './data.ts';
import { projectPage } from './logic.ts';
import type { State } from './state.ts';

export interface Pager {
  temps: HTMLElement[];
  conds: HTMLElement[];
  index(): number;
  /** Springs to city `i` (or jumps when `jump`), and moves the dots' shared indicator there. */
  goTo(i: number, jump?: boolean): void;
  /** Re-seats the row after the scene's width changed. */
  settle(): void;
  /** Runs the gestures; call inside the piece's one scopeMotion. */
  gestures(): void;
}

export interface PagerHooks {
  onPage(i: number): void;
  /** A swipe or pull ended: decide between refreshing and springing back. */
  release(): void;
}

const SPRING = { type: 'spring', visualDuration: 0.45, bounce: 0.1 } as const;
const DOT = { type: 'spring', visualDuration: 0.4, bounce: 0.25 } as const;

export function buildPager(view: HTMLElement, row: HTMLElement, dots: HTMLElement, s: State, live: Live, hooks: PagerHooks): Pager {
  row.innerHTML = CITIES.map(
    (c) => `<section class="wd-panel" aria-label="${c.name}"><p class="wd-region">${c.region}</p><h2 class="wd-name">${c.name}</h2><div class="wd-temp"></div><p class="wd-cond"></p></section>`,
  ).join('');
  dots.innerHTML = CITIES.map((c, i) => `<button type="button" class="wd-dot" data-i="${i}" aria-label="Show ${c.name}"></button>`).join('');
  const dotEls = Array.from(dots.querySelectorAll<HTMLButtonElement>('.wd-dot'));

  // Bind x and y before drag(row): the gesture moves these values, and the sky follows y.
  live.onDispose(styleEffect(row, { x: s.pagerX, y: s.pagerY }));

  // The indicator is replaced, not moved: the new element shares the old one's layout id, and its radius is a motion value.
  const radius: MotionValue<number> = motionValue(9);
  live.onDispose(() => radius.destroy());
  let stopRadius: VoidFunction | undefined;
  live.onDispose(() => stopRadius?.());
  let ind: HTMLElement | undefined;
  const placeIndicator = (i: number): void => {
    ind?.remove();
    stopRadius?.();
    ind = document.createElement('i');
    ind.className = 'wd-ind';
    ind.setAttribute('data-layout-id', 'wd-ind');
    stopRadius = styleEffect(ind, { borderRadius: radius });
    dotEls[i]!.append(ind);
  };

  let current = 0;
  placeIndicator(0);
  const goTo = (i: number, jump = false): void => {
    const to = Math.min(CITIES.length - 1, Math.max(0, i));
    const moved = to !== current;
    current = to;
    if (jump) s.pagerX.set(-to * s.width.get());
    else live.slot('pager:x').animate(s.pagerX, -to * s.width.get(), SPRING);
    if (!moved) return;
    live.slot('pager:dots').layout(dots, () => placeIndicator(to), DOT).shared('wd-ind', DOT);
    hooks.onPage(to);
  };

  return {
    temps: Array.from(row.querySelectorAll<HTMLElement>('.wd-temp')),
    conds: Array.from(row.querySelectorAll<HTMLElement>('.wd-cond')),
    index: () => current,
    goTo,
    settle: () => s.pagerX.set(-current * s.width.get()),
    gestures() {
      const from = { page: 0 };
      drag(row, {
        // The row is wider than the view: element constraints keep it inside, and y has none to give.
        constraints: view,
        elastic: { top: 0, bottom: 0.7, left: 0.3, right: 0.3 },
        directionLock: true,
        momentum: false,
        onStart: () => (from.page = current),
        onEnd: (_e, info) => {
          goTo(projectPage(s.pagerX.get(), info.velocity.x, s.width.get(), CITIES.length, from.page));
          hooks.release();
        },
      });
      press(dotEls, (element) => (_e, info) => {
        if (info.success) goTo(Number((element as HTMLElement).dataset.i));
      });
    },
  };
}
