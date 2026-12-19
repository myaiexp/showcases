// Record Crate: the shelf of sleeves with genre chips, sort and grid/list controls, all moved by Flip
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Live } from '../../shared/live.ts';
import { coverSvg } from './art.ts';
import { GENRES, RECORDS, type Genre, type RecordInfo } from './data.ts';

gsap.registerPlugin(Flip);

export type Filter = Genre | 'All';
export type Sort = 'artist' | 'year';
export type View = 'grid' | 'list';

export interface Crate {
  /** The scrolling region that holds the grid. */
  scroller: HTMLElement;
  setFilter(f: Filter): void;
  setSort(s: Sort): void;
  setView(v: View): void;
  /** Completes and kills any Flip still running on the sleeves. */
  settle(): void;
  /** Sleeves currently on the shelf, in shelf order. */
  visible(): HTMLElement[];
  recordOf(sleeve: HTMLElement): RecordInfo;
  sleeveOf(id: string): HTMLElement;
  /** The highlighted sleeve (keyboard cursor). */
  hot: HTMLElement | null;
  setHot(s: HTMLElement | null): void;
  /** Moves the highlight: columns across, rows down. */
  step(dCol: number, dRow: number): void;
  /** Re-reads the piece's width: column count, compact bar. */
  fit(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, html = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag);
  n.className = cls;
  if (html) n.innerHTML = html;
  return n;
};

const ICON_GRID = '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="4.5" height="4.5" rx="1"/><rect x="9.5" y="2" width="4.5" height="4.5" rx="1"/><rect x="2" y="9.5" width="4.5" height="4.5" rx="1"/><rect x="9.5" y="9.5" width="4.5" height="4.5" rx="1"/></svg>';
const ICON_LIST = '<svg viewBox="0 0 16 16"><path d="M2 3.5h12M2 8h12M2 12.5h12"/></svg>';

interface Opts {
  shop: HTMLElement;
  preview: boolean;
  live: Live;
  signal: AbortSignal;
  onOpen(sleeve: HTMLElement): void;
}

export function createCrate({ shop, preview, live, signal, onOpen }: Opts): Crate {
  let filter: Filter = 'All';
  let sort: Sort = 'artist';
  let view: View = 'grid';

  const bar = el('div', 'bar');
  bar.append(el('div', 'brand', '<b>Crate</b><i>&amp;</i><b>Spindle</b><small>Used &amp; new vinyl</small>'));
  const chips = el('div', 'chips');
  const chipBtn = new Map<string, HTMLButtonElement>();
  for (const g of ['All', ...GENRES]) {
    const b = el('button', 'chip');
    b.type = 'button';
    b.textContent = g;
    b.dataset.filter = g;
    chipBtn.set(g, b);
    chips.append(b);
  }
  bar.append(chips);

  const sortBtn = new Map<string, HTMLButtonElement>();
  const viewBtn = new Map<string, HTMLButtonElement>();
  if (!preview) {
    const tools = el('div', 'tools');
    const sorts = el('div', 'seg');
    for (const [k, label] of [['artist', 'A–Z'], ['year', 'Year']] as const) {
      const b = el('button', 'seg-btn');
      b.type = 'button';
      b.textContent = label;
      b.dataset.sort = k;
      b.setAttribute('aria-label', `Sort by ${k}`);
      sortBtn.set(k, b);
      sorts.append(b);
    }
    const views = el('div', 'seg');
    for (const [k, icon] of [['grid', ICON_GRID], ['list', ICON_LIST]] as const) {
      const b = el('button', 'seg-btn icon', icon);
      b.type = 'button';
      b.dataset.view = k;
      b.setAttribute('aria-label', `${k} view`);
      viewBtn.set(k, b);
      views.append(b);
    }
    tools.append(sorts, views);
    bar.append(tools);
  }

  const scroller = el('div', 'crate');
  const grid = el('div', 'grid');
  scroller.append(grid);
  shop.append(bar, scroller);

  const byId = new Map<string, HTMLElement>();
  const infoOf = new Map<HTMLElement, RecordInfo>();
  for (const r of RECORDS) {
    const s = el(
      'div',
      'sleeve',
      `<div class="art"><div class="cover">${coverSvg(r)}</div></div><div class="meta"><b class="t">${r.title}</b><span class="a">${r.artist}</span><span class="g">${r.genre}</span><span class="y">${r.year}</span></div>`,
    );
    s.setAttribute('role', 'button');
    s.setAttribute('aria-label', `${r.title}, ${r.artist}, ${r.year}`);
    s.dataset.id = r.id;
    byId.set(r.id, s);
    infoOf.set(s, r);
    grid.append(s);
  }
  const sleeves = [...byId.values()];

  const matches = (r: RecordInfo): boolean => filter === 'All' || r.genre === filter;
  const ordered = (): RecordInfo[] =>
    [...RECORDS].sort((a, b) => (sort === 'year' ? a.year - b.year || a.artist.localeCompare(b.artist) : a.artist.localeCompare(b.artist) || a.year - b.year));
  const visible = (): HTMLElement[] => sleeves.filter((s) => s.style.display !== 'none' && grid.contains(s));

  const syncControls = (): void => {
    for (const [k, b] of chipBtn) b.classList.toggle('on', k === filter);
    for (const [k, b] of sortBtn) b.classList.toggle('on', k === sort);
    for (const [k, b] of viewBtn) b.classList.toggle('on', k === view);
    grid.classList.toggle('is-list', view === 'list');
  };
  const place = (): void => {
    for (const r of ordered()) {
      const s = byId.get(r.id)!;
      grid.append(s);
      s.style.display = matches(r) ? '' : 'none';
    }
  };

  const crate: Crate = {
    scroller,
    hot: null,
    visible,
    recordOf: (s) => infoOf.get(s)!,
    sleeveOf: (id) => byId.get(id)!,
    settle() {
      // killFlipsOf completes each running Flip (and so its onEnter/onLeave tweens) before the next one measures
      Flip.killFlipsOf(sleeves);
      grid.style.minHeight = '';
    },
    setHot(s) {
      crate.hot?.classList.remove('is-hot');
      crate.hot = s;
      s?.classList.add('is-hot');
      if (!s) return;
      const top = s.offsetTop;
      const bottom = top + s.offsetHeight;
      if (top < scroller.scrollTop) scroller.scrollTop = top - 8;
      else if (bottom > scroller.scrollTop + scroller.clientHeight) scroller.scrollTop = bottom - scroller.clientHeight + 8;
    },
    step(dCol, dRow) {
      const list = visible();
      if (!list.length) return;
      if (!crate.hot || !list.includes(crate.hot)) return crate.setHot(list[0]!);
      const cols = view === 'list' ? 1 : list.filter((s) => s.offsetTop === list[0]!.offsetTop).length || 1;
      const i = list.indexOf(crate.hot) + dCol + dRow * cols;
      crate.setHot(list[Math.max(0, Math.min(list.length - 1, i))]!);
    },
    fit() {
      const w = shop.clientWidth;
      shop.classList.toggle('is-narrow', w < 560);
      shop.classList.toggle('is-tiny', w < 420);
      grid.style.setProperty('--cols', String(w < 480 ? 2 : w < 740 ? 4 : w < 980 ? 5 : 6));
    },
    setFilter: (f) => change(() => (filter = f)),
    setSort: (s) => change(() => (sort = s)),
    setView(v) {
      if (v === view) return;
      crate.settle();
      view = v;
      const arts = sleeves.map((s) => s.firstElementChild as HTMLElement);
      const state = Flip.getState([...sleeves, ...arts]);
      syncControls();
      const metas = visible().map((s) => s.lastElementChild);
      // nested + scale keeps each cover's size and position consistent inside its moving sleeve
      const flip = Flip.from(state, { duration: 0.7, ease: 'power3.inOut', nested: true, scale: true, absolute: true });
      flip.from(metas, { opacity: 0, duration: 0.35, stagger: 0.015 }, 0.35);
      live.add(flip);
    },
  };

  /** Filter and sort share one Flip: capture, change the DOM, play from the old state. */
  function change(mutate: () => void): void {
    crate.settle();
    crate.setHot(null);
    if (scroller.scrollTop > 0) scroller.scrollTop = 0;
    const state = Flip.getState(sleeves);
    grid.style.minHeight = `${grid.offsetHeight}px`;
    mutate();
    syncControls();
    place();
    const flip = Flip.from(state, {
      duration: 0.7,
      ease: 'power2.inOut',
      absolute: true,
      stagger: { amount: 0.25 },
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.25, stagger: 0.025, ease: 'back.out(1.5)' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.6, duration: 0.35, stagger: 0.02, ease: 'power2.in' }),
      onComplete: () => {
        grid.style.minHeight = '';
      },
    });
    live.add(flip);
  }

  place();
  syncControls();
  crate.fit();
  if (!preview) {
    const on = (t: EventTarget, type: string, fn: (e: Event) => void): void => t.addEventListener(type, fn, { signal });
    on(chips, 'click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-filter]');
      if (b) crate.setFilter(b.dataset.filter as Filter);
    });
    on(bar, 'click', (e) => {
      const t = e.target as Element;
      const s = t.closest<HTMLElement>('[data-sort]');
      const v = t.closest<HTMLElement>('[data-view]');
      if (s) crate.setSort(s.dataset.sort as Sort);
      if (v) crate.setView(v.dataset.view as View);
    });
    on(grid, 'click', (e) => {
      const s = (e.target as Element).closest<HTMLElement>('.sleeve');
      if (s) {
        crate.setHot(s);
        onOpen(s);
      }
    });
  }
  return crate;
}
