// Weather through a day: scrub an hour strip and a whole scene follows; swipe between cities; pull to refresh
import { scopeMotion, styleEffect } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { buildPager } from './cities.ts';
import { buildDetails } from './details.ts';
import { ICONS } from './icons.ts';
import { offsetFromHour } from './logic.ts';
import { runPreview } from './preview.ts';
import { buildRefresh, type Refresh } from './refresh.ts';
import { buildSky } from './sky.ts';
import { createState } from './state.ts';
import { buildStrip } from './strip.ts';
import './style.css';

const mount: Mount = (el, { preview }) => {
  el.innerHTML = `
    <div class="wd${preview ? ' wd-card' : ''}" data-wide="false" aria-label="Weather through a day">
      <div class="wd-main">
        <div class="wd-view">
          <div class="wd-sky"></div>
          <div class="wd-row"></div>
          <div class="wd-top"><time class="wd-clock"></time><div class="wd-dots"></div></div>
        </div>
      </div>
      <aside class="wd-side">
        <div class="wd-bar"><span>Drag the hours, swipe the sky, pull it down</span>
          <button type="button" class="wd-refresh">${ICONS.refresh}<span>Refresh</span></button></div>
        <div class="wd-strip"></div>
        <div class="wd-detail"></div>
      </aside>
    </div>`;
  const q = <T extends HTMLElement>(sel: string): T => el.querySelector<T>(sel)!;
  const root = q('.wd');
  const view = q('.wd-view');

  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  let disposed = false;

  const s = createState(live);
  buildSky(q('.wd-sky'), s, live);
  // The pull moves the sky with the row, which uncovers the spinner behind both.
  live.onDispose(styleEffect(q('.wd-sky'), { y: s.pagerY }));

  const strip = preview ? undefined : buildStrip(q('.wd-strip'), s, live);
  let refresh!: Refresh;
  let details!: ReturnType<typeof buildDetails>;
  const pager = buildPager(view, q('.wd-row'), q('.wd-dots'), s, live, {
    onPage: (i) => strip?.fill(i, true),
    release: () => refresh.release(),
  });
  refresh = buildRefresh(view, s, live, () => {
    strip?.fill(pager.index(), true);
    details.redraw();
  });
  details = buildDetails(preview ? null : q('.wd-detail'), q('.wd-clock'), s, pager, live);
  strip?.fill(0, false);

  // The scene's size drives the sky's maths (width, height) and every length (--u is a hundredth of the height).
  const fit = (): void => {
    root.dataset.wide = String(el.clientWidth >= 760 && !preview);
    const w = view.clientWidth;
    const h = view.clientHeight;
    root.style.setProperty('--u', `${h / 100}px`);
    s.width.set(w);
    s.height.set(h);
    pager.settle();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(el);
  ro.observe(view);
  fit();

  if (preview) {
    live.onDispose(runPreview({ live, s, goTo: (i) => pager.goTo(i), refresh: refresh.run }));
  } else {
    // Effects were bound above, so each drag moves its own motion value. One scope holds every gesture.
    scope.run(() => {
      strip!.gestures();
      pager.gestures();
    });
    // The full view opens on a morning. Set after drag() is armed: arming writes the track's x as 0, and the
    // styleEffect only re-renders on a change, so an earlier set would leave the strip showing midnight.
    s.stripX.set(offsetFromHour(9));
    q('.wd-refresh').addEventListener('click', refresh.run, { signal: ac.signal });
  }

  return () => {
    if (disposed) return;
    disposed = true;
    live.kill();
    scope.cancel();
    ro.disconnect();
    ac.abort();
  };
};

export default mount;
