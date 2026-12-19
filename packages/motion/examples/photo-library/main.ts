// Photo library: a photos app. Wires the grid, trip list, lightbox, keys and the card's script
import { pinch, scopeMotion, stagger } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { PHOTOS } from './data.ts';
import { buildGrid } from './grid.ts';
import { colsFromPinch, MAX_COLS, MIN_COLS } from './layout.ts';
import { buildLightbox } from './lightbox.ts';
import { buildTrips } from './trips.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  const live = createLive();
  const scope = scopeMotion(el, () => undefined);
  const ac = new AbortController();
  const { signal } = ac;

  const app = document.createElement('div');
  app.className = 'pl';
  app.tabIndex = 0;
  app.setAttribute('role', 'application');
  app.setAttribute('aria-label', 'Photo library');
  app.innerHTML = `${preview ? '' : '<nav class="pl-trips" aria-label="Trips"></nav>'}
    <div class="pl-main"><header class="pl-bar"><h2>Library</h2><span class="pl-meta">${PHOTOS.length} photos</span><span class="pl-gap"></span>${
      preview
        ? '<output class="pl-cols"></output>'
        : '<output class="pl-cols"></output><button type="button" class="pl-btn" data-d="1" aria-label="Zoom out: more columns">−</button><button type="button" class="pl-btn" data-d="-1" aria-label="Zoom in: fewer columns">+</button>'
    }</header></div>`;
  el.append(app);
  const main = app.querySelector<HTMLElement>('.pl-main')!;
  const readout = app.querySelector<HTMLOutputElement>('.pl-cols')!;
  const buttons = [...app.querySelectorAll<HTMLButtonElement>('.pl-btn')];

  let trips: ReturnType<typeof buildTrips> | undefined;
  const grid = buildGrid(main, live, {
    cols: preview ? 3 : 4,
    onCols(n) {
      readout.textContent = `${n} per row`;
      for (const b of buttons) b.disabled = (b.dataset.d === '1' && n >= MAX_COLS) || (b.dataset.d === '-1' && n <= MIN_COLS);
    },
    onTrip: (t) => trips?.setActive(t),
  });
  readout.textContent = `${grid.cols()} per row`;
  const lightbox = buildLightbox({ root: el, host: main, live, grid, scope, preview });

  // Wide (a sidebar of trips) from 760px; narrower, the trips become chips above the grid.
  const ro = new ResizeObserver(() => (app.dataset.mode = app.clientWidth >= 760 ? 'wide' : 'compact'));
  ro.observe(app);
  app.dataset.mode = app.clientWidth >= 760 ? 'wide' : 'compact';

  if (!preview) {
    const nav = app.querySelector<HTMLElement>('.pl-trips')!;
    trips = buildTrips(nav, live, signal, (t) => grid.scrollToTrip(t));
    trips.setActive(0);

    scope.run(() => {
      // Pinching the grid changes the column count; the pinch itself moves nothing.
      pinch(
        grid.scroller,
        () => {
          const start = grid.cols();
          return { onPinch: (_e, info) => grid.setCols(colsFromPinch(start, info.scale)) };
        },
        { scale: false, rotate: false, pan: false },
      );
      // pinch() sets touch-action: none; keep one-finger scrolling.
      grid.scroller.style.touchAction = 'pan-y';
    });

    grid.scroller.addEventListener('click', (e) => {
      const tile = (e.target as Element).closest<HTMLElement>('.tile');
      if (tile) lightbox.openPhoto(Number(tile.dataset.n));
    }, { signal });
    for (const b of buttons) b.addEventListener('click', () => grid.setCols(grid.cols() + Number(b.dataset.d)), { signal });

    // Keys live on the app's own focusable root.
    app.addEventListener('keydown', (e) => {
      if (lightbox.isOpen()) {
        if (e.key === 'ArrowRight') lightbox.page(1);
        else if (e.key === 'ArrowLeft') lightbox.page(-1);
        else if (e.key === 'Escape') lightbox.close();
        else return;
      } else if (e.key === '+' || e.key === '=') grid.setCols(grid.cols() - 1);
      else if (e.key === '-') grid.setCols(grid.cols() + 1);
      else return;
      e.preventDefault();
    }, { signal });
  }

  // The tiles on screen fade in one after another.
  live.slot('intro').animate(grid.inView(), { opacity: [0, 1] }, { duration: 0.45, delay: stagger(0.03) });

  // A card has no pointer: one timer calls the same actions the gestures do.
  if (preview) {
    const script = [
      () => grid.setCols(5),
      () => grid.scrollToTrip(1),
      () => grid.setCols(3),
      () => lightbox.openPhoto(grid.visiblePhoto()),
      () => lightbox.page(1),
      () => lightbox.page(1),
      () => lightbox.close(),
      () => grid.scrollToTrip(0),
    ];
    let step = 0;
    live.every(1.7, () => script[step++ % script.length]!());
  }

  let done = false;
  return () => {
    if (done) return;
    done = true;
    live.kill();
    scope.cancel();
    ro.disconnect();
    lightbox.destroy();
    grid.destroy();
    ac.abort();
    app.remove();
  };
};

export default mount;
