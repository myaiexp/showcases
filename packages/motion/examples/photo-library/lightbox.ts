// Lightbox: shared-element open and close, paging, pinch zoom, pan and drag to dismiss
import { motionValue, styleEffect, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import type { Grid } from './grid.ts';
import { PHOTOS } from './data.ts';
import { centreScroll, fitBox } from './layout.ts';
import { bindGestures } from './lb-input.ts';
import { bindValues } from './lb-values.ts';
import { artHtml } from './photos.ts';

const OPEN = { type: 'spring', visualDuration: 0.5, bounce: 0.1, mass: 'auto' } as const;
const SLIDE = { type: 'spring', visualDuration: 0.4, bounce: 0.15 } as const;
const REST = { type: 'spring', visualDuration: 0.35, bounce: 0.2 } as const;
const INSTANT = { duration: 0 } as const;

export interface Lightbox {
  isOpen(): boolean;
  openPhoto(n: number): void;
  /** Closes with the photo flying back into its grid cell (undoing any zoom first). */
  close(): void;
  page(delta: -1 | 1): void;
  destroy(): void;
}

interface Deps {
  root: HTMLElement;
  host: HTMLElement;
  live: Live;
  grid: Grid;
  scope: ReturnType<typeof scopeMotion>;
  preview: boolean;
}

const div = (cls: string): HTMLElement => {
  const e = document.createElement('div');
  e.className = cls;
  return e;
};

export function buildLightbox({ root, host, live, grid, scope, preview }: Deps): Lightbox {
  const lb = div('lb');
  lb.tabIndex = -1;
  lb.style.outline = 'none';
  lb.innerHTML = `<div class="lb-bd"></div>
    <div class="lb-top"><span class="lb-title"></span><span class="lb-count"></span>${preview ? '' : '<button type="button" class="lb-close" aria-label="Close photo">Close</button>'}</div>
    <div class="lb-stage"><div class="lb-slide lb-prev"></div><div class="lb-slide lb-cur"><div class="lb-dim"></div></div><div class="lb-slide lb-next"></div></div>
    <div class="lb-film"></div>`;
  host.append(lb);
  const q = (s: string): HTMLElement => lb.querySelector<HTMLElement>(s)!;
  const [bdEl, top, stage, prev, cur, next, dim, film] = ['.lb-bd', '.lb-top', '.lb-stage', '.lb-prev', '.lb-cur', '.lb-next', '.lb-dim', '.lb-film'].map(q) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];

  const thumbs = PHOTOS.map((p) => {
    const t = document.createElement(preview ? 'div' : 'button');
    t.className = 'thumb';
    t.dataset.n = String(p.n);
    t.setAttribute('data-layout', 'position');
    t.innerHTML = artHtml(p);
    if (!preview) (t as HTMLButtonElement).type = 'button';
    if (!preview) t.setAttribute('aria-label', p.title);
    film.append(t);
    return t;
  });

  const v = bindValues(live, { cur, dim, prev, next, fading: [bdEl, top, film] });
  const { gx, gy, gs, bd, stageW } = v;
  const zoomed = v.zoomed;

  let state: 'closed' | 'open' | 'closing' = 'closed';
  let index = 0;
  let hero: HTMLElement | undefined;
  let heroFx: VoidFunction | undefined;
  let mark: HTMLElement | undefined;
  let paging = false;
  let token = 0;
  let stageH = 0;
  const frames = new Map<HTMLElement, number>();

  const size = (frame: HTMLElement, n: number): void => {
    const b = fitBox(PHOTOS[n]!.aspect, stage.clientWidth, stageH, stage.clientWidth < 520 ? 6 : 18);
    frame.style.width = `${b.w}px`;
    frame.style.height = `${b.h}px`;
  };
  const frame = (n: number): HTMLElement => {
    const f = div('lb-frame');
    f.innerHTML = artHtml(PHOTOS[n]!);
    frames.set(f, n);
    size(f, n);
    return f;
  };
  const makeHero = (n: number): HTMLElement => {
    heroFx?.();
    const f = frame(n);
    // The lightbox photo carries the tile's layout id: that pairs them for the shared transition.
    f.setAttribute('data-layout-id', `photo-${n}`);
    heroFx = styleEffect(f, { borderRadius: motionValue(7) });
    hero = f;
    return f;
  };
  live.onDispose(() => heroFx?.());

  const fill = (n: number): void => {
    dim.replaceChildren(makeHero(n));
    prev.replaceChildren(...(n > 0 ? [frame(n - 1)] : []));
    next.replaceChildren(...(n < PHOTOS.length - 1 ? [frame(n + 1)] : []));
    q('.lb-title').textContent = PHOTOS[n]!.title;
    q('.lb-count').textContent = `${n + 1} / ${PHOTOS.length}`;
    // Frames from the previous page are detached by now.
    frames.forEach((_, f) => f.isConnected || frames.delete(f));
  };
  // The sliding frame in the filmstrip: removed from one thumb and added to the next, same layout id.
  const markThumb = (n: number): void => {
    mark?.remove();
    mark = div('film-frame');
    mark.setAttribute('data-layout-id', 'film-frame');
    thumbs[n]!.append(mark);
  };
  const scrollFilm = (n: number): void => {
    const t = thumbs[n]!;
    film.scrollLeft = centreScroll(t.offsetLeft, t.offsetWidth, film.clientWidth, film.scrollWidth);
  };

  const measure = (): void => {
    stageH = stage.clientHeight;
    stageW.set(stage.clientWidth);
    frames.forEach((n, f) => (f.isConnected ? size(f, n) : frames.delete(f)));
  };
  const ro = new ResizeObserver(measure);
  ro.observe(stage);
  measure();

  const rest = (): void => {
    live.slot('lb:x').animate(gx, 0, REST);
    live.slot('lb:y').animate(gy, 0, REST);
  };

  /** Swaps the shown photo for photo `n` without any visible motion; only the filmstrip frame slides. */
  const commit = (n: number): void => {
    const old = index;
    index = n;
    paging = false;
    gx.jump(0);
    gy.jump(0);
    // One instant layout pass pairs the old photo with its tile and the new tile with the photo.
    live.slot('lb:swap').layout(
      root,
      () => {
        hero?.remove();
        grid.attach(old);
        grid.detach(n);
        grid.ensureVisible(n);
        fill(n);
      },
      INSTANT,
    );
    live.slot('lb:film').layout(
      film,
      () => {
        markThumb(n);
        scrollFilm(n);
      },
      SLIDE,
    );
  };

  const goTo = (delta: -1 | 1, velocity = 0): void => {
    const n = index + delta;
    if (state !== 'open' || paging || n < 0 || n >= PHOTOS.length) return rest();
    paging = true;
    const t = ++token;
    live.slot('lb:y').animate(gy, 0, REST);
    live
      .slot('lb:x')
      .animate(gx, -delta * v.seam(), { type: 'spring', bounce: 0, visualDuration: 0.4, velocity })
      .then(() => {
        if (t === token && state === 'open') commit(n);
      });
  };

  const finish = (t: number): void => {
    if (state !== 'closing' || t !== token) return;
    state = 'closed';
    delete lb.dataset.open;
    dim.replaceChildren();
    prev.replaceChildren();
    next.replaceChildren();
    hero = undefined;
  };

  const doClose = (): void => {
    if (state !== 'open') return;
    state = 'closing';
    const t = ++token;
    paging = false;
    live.slot('lb:bd').animate(bd, 0, { duration: 0.22 });
    live
      .slot('lb:swap')
      .layout(
        root,
        () => {
          heroFx?.();
          heroFx = undefined;
          hero?.remove();
          grid.attach(index);
          if (!preview) grid.tile(index).focus({ preventScroll: true });
        },
        OPEN,
      )
      .then((c) => c.finished.then(() => finish(t)));
    // Safety net if the animation is interrupted and never reports finished.
    live.after(1.6, () => finish(t));
  };

  const openPhoto = (n: number): void => {
    if (state !== 'closed') return;
    state = 'open';
    index = n;
    token++;
    paging = false;
    measure();
    gx.jump(0);
    gy.jump(0);
    gs.jump(1);
    bd.jump(0);
    grid.ensureVisible(n);
    scrollFilm(n);
    live.slot('lb:swap').layout(
      root,
      () => {
        lb.dataset.open = '';
        grid.detach(n);
        fill(n);
        markThumb(n);
        // Opening removed the focused tile: keep focus (and the piece's keys) inside the lightbox.
        if (!preview) lb.focus({ preventScroll: true });
      },
      OPEN,
    );
    live.slot('lb:bd').animate(bd, 1, { duration: 0.3 });
  };

  const close = (): void => {
    if (state !== 'open') return;
    if (!zoomed() && Math.abs(gx.get()) < 2) return doClose();
    // Undo the zoom and pan first, so the photo leaves from where it was opened.
    live.slot('lb:x').animate(gx, 0, REST);
    live.slot('lb:y').animate(gy, 0, REST);
    live.slot('lb:zoom').animate(gs, 1, REST);
    live.after(0.32, doClose);
  };

  // Gestures: full view only, all inside the one scope.
  let stopGestures: VoidFunction | undefined;
  if (!preview) {
    stopGestures = bindGestures({
      scope,
      live,
      v,
      cur,
      isOpen: () => state === 'open',
      index: () => index,
      heroSize: () => ({ w: hero?.offsetWidth ?? 0, h: hero?.offsetHeight ?? 0 }),
      stageH: () => stageH,
      goTo,
      closeNow: doClose,
      grab: () => {
        token++;
        paging = false;
      },
    });
    q('.lb-close').addEventListener('click', close);
    thumbs.forEach((t, n) =>
      t.addEventListener('click', () => {
        if (state !== 'open' || n === index) return;
        if (Math.abs(n - index) === 1) goTo(n > index ? 1 : -1);
        else commit(n);
      }),
    );
  }

  return {
    isOpen: () => state === 'open',
    openPhoto,
    close,
    page: (d) => goTo(d),
    destroy() {
      ro.disconnect();
      stopGestures?.();
    },
  };
}
