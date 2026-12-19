// Map with a bottom sheet: pan and zoom a town, drag the sheet between detents, tap a place and the camera flies to it
import { scopeMotion } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { buildCamera } from './camera.ts';
import { buildPlaces } from './places.ts';
import { runPreview } from './preview.ts';
import { buildSheet } from './sheet.ts';
import { townSvg } from './town.ts';
import './style.css';

const GLASS = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

const mount: Mount = (el, { preview }) => {
  el.innerHTML = `
    <div class="ms${preview ? ' ms-card' : ''}" data-wide="false" data-detent="half" aria-label="Map with a bottom sheet"${preview ? ' inert' : ' tabindex="0"'}>
      <div class="ms-map"><div class="ms-layer">${townSvg()}</div><div class="ms-dim"></div></div>
      <div class="ms-search">${GLASS}<span class="ms-hint">Search Marlow Quay</span></div>
      <div class="ms-zoom"><button type="button" class="ms-plus" aria-label="Zoom in">+</button><button type="button" class="ms-minus" aria-label="Zoom out">&minus;</button></div>
      <section class="ms-sheet" aria-label="Places">
        <div class="ms-head"><button type="button" class="ms-grip" aria-label="Move the sheet to the next height"></button><div class="ms-bar"><h2 class="ms-title">Explore Marlow Quay</h2><button type="button" class="ms-close" aria-label="Close place" hidden>&times;</button></div></div>
        <div class="ms-body">
          <div class="ms-card-box" data-layout hidden></div>
          <div class="ms-chips" data-layout></div>
          <div class="ms-scroll"><ul class="ms-list" data-layout></ul></div>
        </div>
      </section>
    </div>`;
  const q = <T extends HTMLElement>(sel: string): T => el.querySelector<T>(sel)!;
  const root = q('.ms');

  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  let disposed = false;

  const cam = buildCamera(q('.ms-map'), q('.ms-layer'), live, scope);
  const sheet = buildSheet(
    { root, sheet: q('.ms-sheet'), head: q('.ms-head'), body: q('.ms-body'), scroll: q('.ms-scroll'), dim: q('.ms-dim'), search: q('.ms-search'), hint: q('.ms-hint') },
    live,
    scope,
  );
  /** The part of the map the sheet covers, so a flight lands in the part that is left. */
  const inset = (): { left: number; bottom: number } =>
    root.dataset.wide === 'true' ? { left: 384, bottom: 0 } : { left: 0, bottom: root.clientHeight - sheet.ys().peek };
  const places = buildPlaces(
    { layer: q('.ms-layer'), body: q('.ms-body'), title: q('.ms-title'), close: q('.ms-close'), card: q('.ms-card-box'), chips: q('.ms-chips'), list: q('.ms-list') },
    cam,
    live,
    { fly: (p) => cam.flyTo(p, p.zoom, inset()), detent: (d) => sheet.setDetent(d), dragging: () => cam.busy() || sheet.busy() },
  );

  let homed = false;
  const fit = (): void => {
    if (!root.clientWidth || !root.clientHeight) return;
    root.dataset.wide = String(el.clientWidth >= 760 && !preview);
    sheet.fit(root.clientHeight, root.dataset.wide === 'true');
    if (homed) cam.fit();
    else cam.home();
    homed = true;
  };

  if (!preview) {
    // The values were bound when the camera and the sheet were built; each gesture moves its own.
    cam.gestures();
    sheet.gestures();
    places.listen(ac.signal);
    q('.ms-plus').addEventListener('click', () => cam.zoomBy(1.6), { signal: ac.signal });
    q('.ms-minus').addEventListener('click', () => cam.zoomBy(1 / 1.6), { signal: ac.signal });
    const order = ['peek', 'half', 'full'] as const;
    q('.ms-grip').addEventListener(
      'click',
      () => {
        if (!sheet.busy()) sheet.setDetent(order[(order.indexOf(sheet.detent()) + 1) % 3]!);
      },
      { signal: ac.signal },
    );
    root.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          if ((e.target as HTMLElement).closest('.ms-scroll') && sheet.detent() === 'full') return;
          const i = order.indexOf(sheet.detent()) + (e.key === 'ArrowUp' ? 1 : -1);
          sheet.setDetent(order[Math.max(0, Math.min(2, i))]!);
          e.preventDefault();
        } else if (e.key === '+' || e.key === '=') cam.zoomBy(1.6);
        else if (e.key === '-') cam.zoomBy(1 / 1.6);
        else if (e.key === 'Escape') places.select(null);
      },
      { signal: ac.signal },
    );
  }

  const ro = new ResizeObserver(fit);
  ro.observe(el);
  fit();

  if (preview) runPreview(live, { select: places.select, detent: (d) => sheet.setDetent(d), category: places.setCat });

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
