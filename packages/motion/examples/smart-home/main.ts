// A smart home panel: room tiles that open into dimmer, thermostat and blinds, scene chips, a hold-to-lock button
import { motionValue, scopeMotion } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import type { Ctx } from './ctx.ts';
import { ROOMS } from './data.ts';
import { buildLockAll } from './lock.ts';
import { createNav } from './nav.ts';
import { runPreview } from './preview.ts';
import { buildRoom } from './room-panel.ts';
import { buildScenes, type Scenes } from './scenes.ts';
import { createValues } from './values.ts';
import './style.css';

/** Screens at least this wide get the rooms and the open room side by side. */
const WIDE_FROM = 760;
/** The 560x320 card keeps the side-by-side layout, which reads best in that short box. */
const CARD_WIDE_FROM = 520;

const mount: Mount = (el, { preview }) => {
  el.innerHTML = `
    <div class="sh${preview ? ' sh-card' : ''}" tabindex="0" aria-label="Smart home panel" data-view="grid" data-room="-1" data-wide="false">
      <header class="sh-bar">
        <div class="sh-title"><b>Home</b><small></small></div>
        <div class="sh-scenes"></div>
        <div class="sh-lockslot"></div>
      </header>
      <div class="sh-main">
        <div class="sh-rooms"></div>
        <div class="sh-detail"><div class="sh-panels"></div></div>
      </div>
    </div>`;
  const root = el.querySelector<HTMLElement>('.sh')!;
  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  const observers: ResizeObserver[] = [];
  let disposed = false;
  let scenes: Scenes;

  const ctx: Ctx = {
    live,
    scope,
    signal: ac.signal,
    preview,
    interrupt: () => scenes.stop(),
    observe(target, fn) {
      const ro = new ResizeObserver(fn);
      ro.observe(target);
      observers.push(ro);
    },
  };

  // Each room's values, tile and panel. The tiles' corners are one motion value, so layout animations do not squash them.
  const radius = motionValue(22);
  live.onDispose(() => radius.destroy());
  const rooms = ROOMS.map((def) => createValues(def, live));
  const views = rooms.map((r, i) => buildRoom(r, i, ctx, radius));
  const roomsEl = root.querySelector<HTMLElement>('.sh-rooms')!;
  const panelsEl = root.querySelector<HTMLElement>('.sh-panels')!;
  views.forEach((v) => {
    roomsEl.append(v.tile);
    panelsEl.append(v.panel);
  });

  const sub = root.querySelector<HTMLElement>('.sh-title small')!;
  const subtitle = (): void => {
    const n = rooms.filter((r) => r.locked).length;
    sub.textContent = n === rooms.length ? 'All doors locked' : `${n} of ${rooms.length} doors locked`;
  };
  const changed = (): void => {
    subtitle();
    lockAll.refresh();
  };
  const lockAll = buildLockAll(root.querySelector<HTMLElement>('.sh-lockslot')!, rooms, ctx, changed);
  scenes = buildScenes(root.querySelector<HTMLElement>('.sh-scenes')!, rooms, ctx, changed);
  const nav = createNav(root, views, radius, ctx);
  subtitle();

  const fit = (): void => {
    const wide = root.clientWidth >= (preview ? CARD_WIDE_FROM : WIDE_FROM);
    if (root.dataset.wide === String(wide)) return;
    root.dataset.wide = String(wide);
    nav.setWide(wide);
  };
  ctx.observe(root, fit);
  fit();

  if (preview) {
    live.onDispose(runPreview({ live, rooms, nav, scenes, lockAll }));
  } else {
    for (const v of views) {
      v.tile.addEventListener('click', () => nav.select(Number(v.tile.dataset.i)), { signal: ac.signal });
      v.back.addEventListener('click', () => nav.close(), { signal: ac.signal });
    }
    // Keys on the panel's own root, never the document.
    root.addEventListener('keydown', (e) => e.key === 'Escape' && nav.close(), { signal: ac.signal });
  }

  return () => {
    if (disposed) return;
    disposed = true;
    live.kill();
    scope.cancel();
    observers.forEach((o) => o.disconnect());
    ac.abort();
  };
};

export default mount;
