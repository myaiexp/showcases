// Week calendar: drag, resize, hold to create, views by shared layout ids
import { scopeMotion } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { buildChrome, type ChromeHooks } from './chrome.ts';
import { armCreate } from './create.ts';
import type { Ctx } from './ctx.ts';
import { NOW_START, TODAY } from './data.ts';
import { buildGrid } from './grid.ts';
import { clamp, tickClock, yOf } from './logic.ts';
import { Model } from './model.ts';
import { runPreview } from './preview.ts';
import { createCalendar, type Calendar } from './views.ts';
import './style.css';

/** Wide: the mini-month beside the week. Compact: the phone's day view with a swipeable strip. */
const WIDE_FROM = 760;
const COMPACT_BELOW = 560;

const PLUS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const CHEV = (d: string): string => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const mount: Mount = (el, { preview }) => {
  el.innerHTML = `
    <div class="cw${preview ? ' cw-cardmode' : ''}" ${preview ? '' : 'tabindex="0" aria-label="Week calendar"'} data-size="mid" data-view="week">
      <aside class="cw-side">
        <div class="cw-mini"><h3>December 2026</h3>
          <div class="cw-dow" aria-hidden="true"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
          <div class="cw-mini-grid"></div></div>
        <ul class="cw-legend" aria-label="Calendars"></ul>
      </aside>
      <section class="cw-main">
        <header class="cw-bar">
          <div class="cw-title"><h2></h2><small></small></div>
          <div class="cw-tools">
            <button type="button" class="cw-btn cw-prev" aria-label="Previous day">${CHEV('m10 3-5 5 5 5')}</button>
            <button type="button" class="cw-btn cw-today">Today</button>
            <button type="button" class="cw-btn cw-next" aria-label="Next day">${CHEV('m6 3 5 5-5 5')}</button>
            <div class="cw-seg" role="group" aria-label="View">
              <button type="button" data-v="day"><span>Day</span></button><button type="button" data-v="week"><span>Week</span></button><button type="button" data-v="agenda"><span>Agenda</span></button>
            </div>
            <button type="button" class="cw-btn cw-add" aria-label="New event">${PLUS}</button>
          </div>
        </header>
        <div class="cw-strip"><div class="cw-chips"></div></div>
        <div class="cw-scroll"></div>
      </section>
    </div>`;
  const root = el.querySelector<HTMLElement>('.cw')!;
  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  let observer: ResizeObserver | undefined;
  let disposed = false;
  const ctx: Ctx = { live, scope, root, preview, signal: ac.signal };

  // A card is short, so its hours are shorter.
  const ppm = preview ? 0.6 : 0.9;
  root.style.setProperty('--hour', `${60 * ppm}px`);
  if (preview) root.inert = true;

  const model = new Model();
  const grid = buildGrid(live, root.querySelector<HTMLElement>('.cw-scroll')!, ppm);
  let cal!: Calendar;
  let built = false;
  const fit = (): void => {
    const w = root.clientWidth;
    const size = w >= WIDE_FROM ? 'wide' : w < COMPACT_BELOW ? 'compact' : 'mid';
    if (root.dataset.size === size) return;
    const was = root.dataset.size;
    root.dataset.size = size;
    // The move handle exists only in the compact layout: crossing it rebuilds the events.
    if (built && !preview && (was === 'compact') !== (size === 'compact')) {
      // Until the reader picks a view, the size decides it: the phone's day, the wide week.
      const by = size === 'compact' ? 'day' : 'week';
      if (!picked && cal.view !== by) cal.setView(by);
      else cal.rearm();
    }
  };
  let picked = false;
  const hooks: ChromeHooks = {
    setView: (v) => {
      picked = true;
      cal.setView(v);
    },
    setDay: (d) => {
      if (cal.view === 'week') picked = true;
      cal.setDay(d);
    },
    stepDay: (by) => cal.setDay(clamp(cal.day + by, 0, 6)),
    add: () => void cal.make(cal.day, cal.freeStart()),
  };
  const chrome = buildChrome(ctx, model, hooks);
  const compact = (el.clientWidth || window.innerWidth) < COMPACT_BELOW;
  // The size is known before the calendar is built, so its events know whether they are moved from a handle.
  fit();
  cal = createCalendar({ ctx, grid, model, chrome, ppm, view: !preview && compact ? 'day' : 'week', day: TODAY });
  built = true;
  if (!preview) armCreate(ctx, grid, cal, ppm);

  // The now-line: a simulated clock, one minute a second.
  let clock = NOW_START;
  grid.now(clock, 0);
  live.every(1, () => grid.now((clock = tickClock(clock)), 1));
  live.after(0.05, () => {
    if (!grid.scroller.scrollTop && root.dataset.view !== 'agenda') grid.scroller.scrollTop = Math.max(0, yOf(8 * 60, ppm) - 6);
  });

  observer = new ResizeObserver(fit);
  observer.observe(root);

  if (preview) live.onDispose(runPreview(ctx, cal));

  return () => {
    if (disposed) return;
    disposed = true;
    live.kill();
    scope.cancel();
    observer?.disconnect();
    ac.abort();
  };
};

export default mount;
