// Mini-player and now-playing panel: the cover, title and play button are shared layout elements that fly between them
import { motionValue, styleEffect, transformValue, type scopeMotion } from 'motion';
import type { Live } from '../../shared/live.ts';
import type { Clock } from './clock.ts';
import { createCarousel, STAGE_HTML, type Carousel } from './carousel.ts';
import { paintArt } from './covers.ts';
import { albumOf, type Track } from './data.ts';
import { ICONS, PAUSE, PLAY } from './icons.ts';
import { bindPanel } from './panel-values.ts';
import type { Scrubber } from './scrubber.ts';
import { tap } from './tap.ts';

const OPEN = { type: 'spring', visualDuration: 0.5, bounce: 0.1, mass: 'auto' } as const;
const INSTANT = { duration: 0 } as const;
const POP = { type: 'spring', visualDuration: 0.4, bounce: 0.35 } as const;

export interface PlayerActions {
  toggle(): void;
  /** A button or key asks for the next or previous track. */
  go(delta: -1 | 1): void;
  /** A page finished (or a card asked): move the session. */
  commit(delta: -1 | 1): void;
  canGo(delta: -1 | 1): boolean;
  openQueue(): void;
}

export interface Player {
  isOpen(): boolean;
  open(): void;
  close(): void;
  /** Repaints both players and the neighbour covers. `pop` marks a jump rather than a page. */
  setTrack(cur: Track, prev: Track | undefined, next: Track | undefined, pop: boolean): void;
  setPlaying(on: boolean, animated: boolean): void;
  /** Wide: the panel is always open and has no mini-player. */
  setWide(wide: boolean): void;
  page(delta: -1 | 1): void;
  measure(): void;
  destroy(): void;
}

interface Deps {
  root: HTMLElement;
  live: Live;
  scope: ReturnType<typeof scopeMotion>;
  clock: Clock;
  scrubber: Scrubber;
  preview: boolean;
  actions: PlayerActions;
}

const div = (cls: string, html = ''): HTMLElement => {
  const e = document.createElement('div');
  e.className = cls;
  e.innerHTML = html;
  return e;
};

export function createPlayer(d: Deps): Player {
  const { root, live, scope, clock, preview, actions } = d;
  const btn = (label: string, cls: string, svg: string): HTMLElement => {
    const b = document.createElement(preview ? 'span' : 'button');
    if (!preview) (b as HTMLButtonElement).type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', label);
    b.innerHTML = svg;
    return b;
  };

  const mini = div('mp-mini', '<div class="mp-mini-art"></div><div class="mp-mini-title"></div><div class="mp-mini-play"></div><div class="mp-mini-bar"><i></i></div>');
  const now = div('mp-now', `<div class="mp-bg"></div>
    <header class="mp-bar"><span class="mp-bar-btn" data-act="down"></span><span class="mp-bar-t">Now playing</span><span class="mp-bar-btn" data-act="queue"></span></header>
    <div class="mp-stage">${STAGE_HTML}</div>
    <div class="mp-info"><div class="mp-ttl-slot"></div><div class="mp-scrub-slot"></div><div class="mp-ctl"><span class="mp-ctl-prev"></span><div class="mp-play-slot"></div><span class="mp-ctl-next"></span></div></div>`);
  root.append(mini, now);
  const q = (host: HTMLElement, s: string): HTMLElement => host.querySelector<HTMLElement>(s)!;
  const [bg, bar, stage, info] = ['.mp-bg', '.mp-bar', '.mp-stage', '.mp-info'].map((s) => q(now, s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  const [curEl, dim, prevEl, nextEl] = ['.mp-cur', '.mp-dim', '.mp-prev', '.mp-next'].map((s) => q(stage, s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  q(now, '.mp-scrub-slot').append(d.scrubber.el);

  // The three shared pieces, once for the mini-player and once for the panel. Only one of each
  // pair is in the document at a time, which is what makes the layout animation a shared one.
  const pair = (): HTMLElement[] => [div('mp-art mp-np-art'), div('mp-ttl', '<b></b><span></span>'), btn('Play', 'mp-play', ICONS.play)];
  const [artMini, ttlMini, playMini] = pair() as [HTMLElement, HTMLElement, HTMLElement];
  const [artFull, ttlFull, playFull] = pair() as [HTMLElement, HTMLElement, HTMLElement];
  const sharedIds = ['np-cover', 'np-title', 'np-play'];
  [artMini, ttlMini, playMini].forEach((e, i) => e.setAttribute('data-layout-id', sharedIds[i]!));
  [artFull, ttlFull, playFull].forEach((e, i) => e.setAttribute('data-layout-id', sharedIds[i]!));
  const miniSlots = ['.mp-mini-art', '.mp-mini-title', '.mp-mini-play'].map((s) => q(mini, s));
  const fullSlots = [dim, q(now, '.mp-ttl-slot'), q(now, '.mp-play-slot')];
  const miniParts = [artMini, ttlMini, playMini];
  const fullParts = [artFull, ttlFull, playFull];
  const paths = [playMini, playFull].map((b) => b.querySelector('path')!);

  const place = (open: boolean): void => {
    // Closing removes or inerts the focused control: hand focus to the root so its keys keep working.
    if (!open && now.contains(document.activeElement)) root.focus({ preventScroll: true });
    (open ? miniSlots : fullSlots).forEach((s) => s.replaceChildren());
    (open ? fullSlots : miniSlots).forEach((s, i) => s.append((open ? fullParts : miniParts)[i]!));
    now.inert = !open;
  };

  // Corner radii as motion values: layout animations correct them while a cover changes size.
  const radii = [motionValue(9), motionValue(16)];
  const progress = transformValue(() => clock.elapsed.get() / clock.duration());
  const fx = [styleEffect(artMini, { borderRadius: radii[0]! }), styleEffect(artFull, { borderRadius: radii[1]! }), styleEffect(q(mini, '.mp-mini-bar i'), { scaleX: progress })];

  const prevBtn = btn('Previous track', 'mp-skip', ICONS.prev);
  const nextBtn = btn('Next track', 'mp-skip', ICONS.next);
  const downBtn = btn('Collapse player', 'mp-ico', ICONS.down);
  const queueBtn = btn('Open queue', 'mp-ico', ICONS.list);
  q(now, '.mp-ctl-prev').replaceWith(prevBtn);
  q(now, '.mp-ctl-next').replaceWith(nextBtn);
  q(now, '[data-act=down]').replaceWith(downBtn);
  q(now, '[data-act=queue]').replaceWith(queueBtn);

  const v = bindPanel(live, { cur: curEl, dim, prev: prevEl, next: nextEl, bg, info, fading: [bar, d.scrubber.el, prevBtn, nextBtn] });
  for (const f of fx) live.onDispose(f);
  live.onDispose(() => [...radii, progress].forEach((x) => x.destroy()));

  let state: 'closed' | 'open' | 'closing' = 'closed';
  let wide = false;
  let token = 0;
  let shown = false;
  let moded = false;

  const finish = (t: number): void => {
    if (state !== 'closing' || t !== token) return;
    state = 'closed';
    delete now.dataset.open;
    v.gx.jump(0);
    v.gy.jump(0);
    v.po.jump(0);
  };

  const open = (): void => {
    if (wide || state !== 'closed') return;
    state = 'open';
    token++;
    measure();
    v.gx.jump(0);
    v.gy.jump(0);
    live.slot('np:layout').layout(root, () => {
      now.dataset.open = '';
      place(true);
    }, OPEN);
    live.slot('np:po').animate(v.po, 1, { duration: 0.32 });
  };

  const close = (): void => {
    if (wide || state !== 'open') return;
    state = 'closing';
    const t = ++token;
    live.slot('np:po').animate(v.po, 0, { duration: 0.28 });
    live.slot('np:layout').layout(root, () => place(false), OPEN).then((c) => c.finished.then(() => finish(t)));
    // Safety net if the animation is interrupted and never reports finished.
    live.after(1.6, () => finish(t));
  };

  const carousel: Carousel = createCarousel({
    stage, live, scope, v, preview,
    canPage: actions.canGo,
    onCommit: actions.commit,
    onCollapse: close,
  });

  function measure(): void {
    const [w, h] = [stage.clientWidth, stage.clientHeight];
    const pad = w < 420 ? 12 : 22;
    stage.style.setProperty('--cover', `${Math.max(48, Math.floor(Math.min(w - pad * 2, h - pad)))}px`);
    now.dataset.shape = now.clientWidth > now.clientHeight * 1.3 ? 'land' : 'port';
    carousel.measure();
    d.scrubber.measure();
  }
  const ro = new ResizeObserver(measure);
  ro.observe(now);
  ro.observe(stage);

  if (!preview) {
    const dip = (b: HTMLElement): Element | null => b.querySelector('svg');
    tap({ scope, live }, playMini, 'tap:play-mini', actions.toggle, { target: dip(playMini) });
    tap({ scope, live }, playFull, 'tap:play-full', actions.toggle, { target: dip(playFull), depth: 0.84 });
    tap({ scope, live }, prevBtn, 'tap:prev', () => actions.go(-1), { target: dip(prevBtn), depth: 0.8 });
    tap({ scope, live }, nextBtn, 'tap:next', () => actions.go(1), { target: dip(nextBtn), depth: 0.8 });
    tap({ scope, live }, downBtn, 'tap:down', close, { target: dip(downBtn) });
    tap({ scope, live }, queueBtn, 'tap:queue', actions.openQueue, { target: dip(queueBtn) });
    // Tapping anywhere on the mini-player but its play button opens the panel.
    tap({ scope, live }, mini, 'tap:mini', open, { target: null, skip: (e) => !!(e.target as Element).closest('.mp-play') });
    mini.tabIndex = 0;
    mini.setAttribute('role', 'button');
    mini.setAttribute('aria-label', 'Open player');
  }

  place(false);

  return {
    isOpen: () => wide || state === 'open',
    open,
    close,
    setTrack(cur, prev, next, pop) {
      const album = albumOf(cur.id);
      paintArt(artMini, album);
      paintArt(artFull, album);
      for (const t of [ttlMini, ttlFull]) {
        t.querySelector('b')!.textContent = cur.title;
        t.querySelector('span')!.textContent = cur.artist;
      }
      carousel.paint(prev && albumOf(prev.id), next && albumOf(next.id));
      if (!shown) return void (shown = true);
      if (pop) {
        live.slot('np:pop-mini').animate(miniSlots[0]!, { scale: [0.82, 1], opacity: [0.3, 1] }, POP);
        live.slot('np:pop-cur').animate(curEl, { opacity: [0.15, 1] }, { duration: 0.4 });
      }
    },
    setPlaying(on, animated) {
      for (const b of [playMini, playFull]) b.setAttribute('aria-label', on ? 'Pause' : 'Play');
      paths.forEach((p, i) => {
        if (animated) live.slot(`np:play-${i}`).animate(p, { d: on ? PAUSE : PLAY }, { duration: 0.35, ease: 'easeInOut' });
        else p.setAttribute('d', on ? PAUSE : PLAY);
      });
    },
    setWide(next) {
      if (next === wide && moded) return;
      wide = next;
      const apply = (): void => {
        state = next ? 'open' : 'closed';
        if (next) now.dataset.open = '';
        else delete now.dataset.open;
        place(next);
        v.po.jump(next ? 1 : 0);
        v.gx.jump(0);
        v.gy.jump(0);
      };
      // Switching while shown goes through one instant layout pass, so no stale shared node is left behind.
      if (moded) live.slot('np:mode').layout(root, apply, INSTANT);
      else apply();
      moded = true;
      carousel.arm(!next);
    },
    page: (delta) => carousel.page(delta),
    measure,
    destroy() {
      ro.disconnect();
      carousel.destroy();
    },
  };
}
