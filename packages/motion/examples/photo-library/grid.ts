// The trip-grouped justified grid: its DOM, reflow to a column count (animateLayout), scrolling
import { motionValue, propEffect, styleEffect } from 'motion';
import type { Live } from '../../shared/live.ts';
import { PHOTOS, TRIPS, photosOf } from './data.ts';
import { MAX_COLS, MIN_COLS, activeIndex, clamp, justify, type Rect } from './layout.ts';
import { artHtml } from './photos.ts';

export const GAP = 4;
/** Heavier photos move with more weight: mass comes from each tile's size. */
const REFLOW = { type: 'spring', visualDuration: 0.55, bounce: 0.12, mass: 'auto' } as const;
const SCROLL = { type: 'spring', visualDuration: 0.7, bounce: 0 } as const;
const HEAD_PROBE = 56;

export interface Grid {
  scroller: HTMLElement;
  cols(): number;
  setCols(n: number, animate?: boolean): void;
  /** Takes a photo's tile out of the grid (its place is taken by the lightbox photo) and puts it back. */
  detach(n: number): void;
  attach(n: number): void;
  /** Instantly scrolls so the photo is on screen. */
  ensureVisible(n: number): void;
  scrollToTrip(trip: number): void;
  activeTrip(): number;
  /** The photo nearest the middle of the viewport. */
  visiblePhoto(): number;
  tile(n: number): HTMLElement;
  /** Tiles in view, for an intro. */
  inView(): HTMLElement[];
  destroy(): void;
}

export interface GridOptions {
  cols: number;
  onCols?(cols: number): void;
  onTrip?(trip: number): void;
}

const div = (cls: string, tag = 'div'): HTMLElement => {
  const e = document.createElement(tag);
  e.className = cls;
  return e;
};

export function buildGrid(host: HTMLElement, live: Live, opts: GridOptions): Grid {
  const scroller = div('pl-scroll');
  scroller.style.position = 'relative';
  const ac = new AbortController();
  let cols = clamp(opts.cols, MIN_COLS, MAX_COLS);
  let lastTrip = 0;

  const sections: HTMLElement[] = [];
  const cells: HTMLElement[] = [];
  const tiles: HTMLElement[] = [];
  const rects: Rect[] = [];

  TRIPS.forEach((trip, ti) => {
    const section = div('pl-trip');
    // Sections only change position when a reflow changes the heights above them.
    section.setAttribute('data-layout', 'position');
    const head = div('pl-head', 'h3');
    head.innerHTML = `<b></b><span></span>`;
    head.querySelector('b')!.textContent = trip.name;
    head.querySelector('span')!.textContent = `${trip.month} · ${photosOf(ti).length} photos`;
    const cell = div('pl-cells');
    section.append(head, cell);
    scroller.append(section);
    sections.push(section);
    cells.push(cell);
  });

  for (const p of PHOTOS) {
    const tile = div('tile', 'button') as HTMLButtonElement;
    tile.type = 'button';
    tile.dataset.n = String(p.n);
    tile.setAttribute('data-layout', '');
    // The id pairs the tile with its lightbox photo (a shared-element transition).
    tile.setAttribute('data-layout-id', `photo-${p.n}`);
    tile.setAttribute('aria-label', p.title);
    tile.innerHTML = artHtml(p);
    // Corners are a motion value so layout animation can keep them round while the tile stretches.
    live.onDispose(styleEffect(tile, { borderRadius: motionValue(7) }));
    cells[p.trip]!.append(tile);
    tiles[p.n] = tile;
  }
  host.append(scroller);

  const topOf = (n: number): number => sections[PHOTOS[n]!.trip]!.offsetTop + cells[PHOTOS[n]!.trip]!.offsetTop + rects[n]!.y;

  /** Writes every rect for the current column count. No animation: callers wrap it. */
  const place = (): void => {
    const width = cells[0]!.clientWidth;
    TRIPS.forEach((_, ti) => {
      const ps = photosOf(ti);
      const { rects: rs, height } = justify(ps.map((p) => p.aspect), width, GAP, cols);
      cells[ti]!.style.height = `${height}px`;
      ps.forEach((p, k) => {
        const r = rs[k]!;
        rects[p.n] = r;
        const s = tiles[p.n]!.style;
        s.left = `${r.x}px`;
        s.top = `${r.y}px`;
        s.width = `${r.w}px`;
        s.height = `${r.h}px`;
      });
    });
  };

  const visiblePhoto = (): number => {
    const mid = scroller.scrollTop + scroller.clientHeight / 2;
    const cx = cells[0]!.clientWidth / 2;
    let best = 0;
    let bestD = Infinity;
    for (const p of PHOTOS) {
      const r = rects[p.n]!;
      const d = Math.abs(topOf(p.n) + r.h / 2 - mid) + Math.abs(r.x + r.w / 2 - cx) * 0.3;
      if (d < bestD) [best, bestD] = [p.n, d];
    }
    return best;
  };

  const setCols = (n: number, animate = true): void => {
    n = clamp(n, MIN_COLS, MAX_COLS);
    if (n === cols) return;
    cols = n;
    opts.onCols?.(n);
    if (!animate) return place();
    // Keep the photo in the middle of the view where it is while everything around it moves.
    const anchor = visiblePhoto();
    const offset = topOf(anchor) - scroller.scrollTop;
    live.slot('grid:reflow').layout(
      scroller,
      () => {
        place();
        scroller.scrollTop = topOf(anchor) - offset;
      },
      REFLOW,
    );
  };

  // Scrolling animates a motion value that propEffect writes to scrollTop.
  const scrollMV = motionValue(0);
  live.onDispose(propEffect(scroller as unknown as object, { scrollTop: scrollMV }));
  live.onDispose(() => scrollMV.destroy());
  const scrollTo = (top: number): void => {
    scrollMV.jump(scroller.scrollTop);
    live.slot('grid:scroll').animate(scrollMV, clamp(top, 0, scroller.scrollHeight - scroller.clientHeight), SCROLL);
  };

  const tops = (): number[] => sections.map((s) => s.offsetTop);
  const activeTrip = (): number => activeIndex(tops(), scroller.scrollTop, HEAD_PROBE);
  scroller.addEventListener(
    'scroll',
    () => {
      const t = activeTrip();
      if (t !== lastTrip) opts.onTrip?.((lastTrip = t));
    },
    { passive: true, signal: ac.signal },
  );

  let width = 0;
  const ro = new ResizeObserver(() => {
    const w = cells[0]!.clientWidth;
    if (w === width) return;
    width = w;
    place();
  });
  ro.observe(scroller);
  place();
  width = cells[0]!.clientWidth;

  return {
    scroller,
    cols: () => cols,
    setCols,
    detach: (n) => tiles[n]!.remove(),
    attach(n) {
      const t = tiles[n]!;
      if (!t.isConnected) cells[PHOTOS[n]!.trip]!.append(t);
    },
    ensureVisible(n) {
      const top = topOf(n);
      const h = rects[n]!.h;
      if (top < scroller.scrollTop + HEAD_PROBE || top + h > scroller.scrollTop + scroller.clientHeight) {
        scroller.scrollTop = top - (scroller.clientHeight - h) / 2;
      }
    },
    scrollToTrip: (trip) => scrollTo(sections[trip]!.offsetTop),
    activeTrip,
    visiblePhoto,
    tile: (n) => tiles[n]!,
    inView: () => tiles.filter((_, n) => topOf(n) < scroller.scrollTop + scroller.clientHeight && topOf(n) + rects[n]!.h > scroller.scrollTop),
    destroy() {
      ac.abort();
      ro.disconnect();
    },
  };
}
