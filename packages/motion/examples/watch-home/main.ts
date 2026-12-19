// A smartwatch home screen: a draggable hex field of lens-scaled bubbles, a zooming crown, and apps that grow out of them
import { drag, motionValue, press, scopeMotion, styleEffect } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import type { AppView } from './app.ts';
import { createActivity } from './app-activity.ts';
import { createTimer } from './app-timer.ts';
import { createWeather } from './app-weather.ts';
import { bindCrown, buildCrown } from './crown.ts';
import { buildField } from './field.ts';
import { APPS } from './icons.ts';
import { runPreview } from './preview.ts';
import './style.css';

const SPRING = { type: 'spring', visualDuration: 0.55, bounce: 0.16 } as const;

const mount: Mount = (el, { preview }) => {
  el.innerHTML = `
    <div class="wm${preview ? ' wm-card' : ''}" tabindex="0" aria-label="Watch home screen">
      <div class="wm-stage">
        <div class="wm-watch">
          <i class="wm-strap wm-up"></i><i class="wm-strap wm-down"></i>
          <div class="wm-case">
            <div class="wm-face">
              <div class="wm-bounds"></div>
              <div class="wm-field"></div>
              <div class="wm-name">Activity</div>
              <div class="wm-layer"></div>
            </div>
          </div>
        </div>
      </div>
      <aside class="wm-cap">
        <p class="wm-kicker">Now open</p>
        <h2 class="wm-now">Home screen</h2>
        <p class="wm-tip">Drag the bubbles and let go: they glide. Scroll over the crown, or drag it up and down, to zoom. Tap Activity, Timer or Weather, and press the crown to come back.</p>
      </aside>
    </div>`;
  const root = el.querySelector<HTMLElement>('.wm')!;
  const watch = el.querySelector<HTMLElement>('.wm-watch')!;
  const fieldEl = el.querySelector<HTMLElement>('.wm-field')!;
  const bounds = el.querySelector<HTMLElement>('.wm-bounds')!;
  const layer = el.querySelector<HTMLElement>('.wm-layer')!;
  const nameEl = el.querySelector<HTMLElement>('.wm-name')!;
  const nowEl = el.querySelector<HTMLElement>('.wm-now')!;

  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  let disposed = false;

  const f = buildField(fieldEl, live);
  const crown = buildCrown(watch, live, f.zoom);
  live.onDispose(f.nearest.on('change', (i) => (nameEl.textContent = APPS[i]!.name)));

  // Apps are built once and re-attached each time they open.
  const env = { live, scope, preview, signal: ac.signal };
  const views: Record<number, AppView> = { 0: createActivity(env), 1: createTimer(env), 4: createWeather(env) };
  const wraps = new Map<number, HTMLElement>();
  // Corners are motion values (layout-animations.md), so they do not squash while a layout animation resizes the element.
  const bubbleR = motionValue(30);
  const appR = motionValue(140);
  live.onDispose(() => [bubbleR, appR].forEach((mv) => mv.destroy()));
  for (const [key, view] of Object.entries(views)) {
    const i = Number(key);
    const wrap = document.createElement('div');
    wrap.className = 'wm-app';
    wrap.style.setProperty('--hue', String(APPS[i]!.hue));
    wrap.setAttribute('data-layout-id', `app-${i}`);
    wrap.innerHTML = `<div class="wm-body"></div>`;
    wrap.firstElementChild!.append(view.el);
    live.onDispose(styleEffect(wrap, { borderRadius: appR }));
    live.onDispose(styleEffect(f.bubbles[i]!.querySelector<HTMLElement>('.wm-b')!, { borderRadius: bubbleR }));
    wraps.set(i, wrap);
  }

  let openIdx = -1;
  let busy = false;
  const bodyOf = (i: number): HTMLElement => wraps.get(i)!.firstElementChild as HTMLElement;
  // Each bubble's face, kept here: opening takes it out of the DOM, so it can't be found by query on close.
  const inners = f.bubbles.map((b) => b.querySelector<HTMLElement>('.wm-b')!);
  const innerOf = (i: number): HTMLElement => inners[i]!;

  /** The bubble grows into its app: the bubble leaves the DOM as the app arrives with the same layout id. */
  const openApp = (i: number): void => {
    const view = views[i];
    if (!view || busy || openIdx >= 0) return;
    busy = true;
    openIdx = i;
    const inner = innerOf(i);
    const body = bodyOf(i);
    inner.setAttribute('data-layout-id', `app-${i}`);
    body.style.opacity = '0';
    nowEl.textContent = APPS[i]!.name;
    live.slot('wm:layout').layout(root, () => {
      inner.remove();
      layer.append(wraps.get(i)!);
    }, SPRING).shared(`app-${i}`, SPRING);
    live.after(0.5, () => {
      view.enter();
      live.slot('wm:body').animate(body, { opacity: 1 }, { duration: 0.25 });
      live.after(0.2, () => (busy = false));
      if (preview) view.demo?.();
    });
  };

  /** Fades the app out, then the layout animation shrinks it back into its bubble. */
  const closeApp = (): void => {
    const i = openIdx;
    if (i < 0 || busy) return;
    busy = true;
    views[i]!.leave();
    live.slot('wm:body').animate(bodyOf(i), { opacity: 0 }, { duration: 0.15 });
    nowEl.textContent = 'Home screen';
    live.after(0.17, () => {
      live.slot('wm:layout').layout(root, () => {
        wraps.get(i)!.remove();
        f.bubbles[i]!.append(innerOf(i));
      }, SPRING).shared(`app-${i}`, SPRING);
      // The face keeps its data-layout-id: Motion holds a node for it either way, and live.kill() can only
      // release the nodes of elements it can still find by their layout attributes.
      live.after(0.7, () => {
        openIdx = -1;
        busy = false;
      });
    });
  };

  // The crown keeps its own zoom target; once it is bound, every zoom change goes through it.
  let setZoom = (z: number): void => f.zoom.set(z);

  /** Crown press: leave the open app, or glide the field back to the centre at normal zoom. */
  const home = (): void => {
    if (openIdx >= 0) return closeApp();
    drift(0, 0);
    setZoom(1);
  };

  const drift = (ux: number, uy: number): void => {
    const to = { type: 'spring', bounce: 0.12, visualDuration: 1.5 } as const;
    live.slot('field:x').animate(f.x, ux * f.spacing.get(), to);
    live.slot('field:y').animate(f.y, uy * f.spacing.get(), to);
  };

  /** A bubble with no app behind it pops. */
  const pop = (i: number): void => {
    live.slot(`wm:pop-${i}`).animate(innerOf(i), { scale: [1, 1.3, 1] }, { type: 'spring', bounce: 0.45, visualDuration: 0.45 });
  };

  // Everything follows the element's size: the face's diameter sets every length through --d.
  const fit = (): void => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    const wide = w >= 760 && !preview;
    const d = Math.max(120, Math.floor(wide ? Math.min(h * 0.74, w * 0.4) : Math.min((w - 16) / 1.22, h * 0.84)));
    root.dataset.wide = String(wide);
    root.style.setProperty('--d', `${d}px`);
    f.spacing.set(d * 0.205);
    f.radius.set(d / 2);
    appR.set(d / 2);
    bubbleR.set(d * 0.0925);
  };
  const ro = new ResizeObserver(fit);
  ro.observe(el);
  fit();

  if (preview) {
    live.onDispose(runPreview({ live, f, openApp, closeApp, drift, setZoom: (z) => setZoom(z) }));
  } else {
    // Gestures live in the one scope. Effects were bound above, so drag moves the field's own x and y.
    scope.run(() => {
      drag(fieldEl, {
        constraints: bounds,
        elastic: 0.22,
        transition: { power: 0.7, timeConstant: 420, bounceStiffness: 240, bounceDamping: 26 },
      });
      // A tap: press only succeeds when the pointer did not travel, so a drag never opens an app.
      press(f.bubbles, (element) => (_e, info) => {
        if (!info.success) return;
        const i = Number((element as HTMLElement).dataset.i);
        if (views[i]) openApp(i);
        else pop(i);
      });
    });
    setZoom = bindCrown(crown, { zoom: f.zoom, live, scope, signal: ac.signal, home });
    root.addEventListener('keydown', (e) => e.key === 'Escape' && closeApp(), { signal: ac.signal });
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
