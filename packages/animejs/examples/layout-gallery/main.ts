// Layout Gallery: a filterable mineral drawer where every change (filter, sort, view, detail) is one layout.update()
import { createLayout, createScope, stagger } from 'animejs';
import type { Mount } from '@/types.ts';
import { CATEGORIES, MINERALS, SORTS, type SortKey } from './data.ts';
import { buildView, fillDetail } from './view.ts';
import './style.css';
import './detail.css';
import './compact.css';

type Cat = 'All' | (typeof CATEGORIES)[number];
type ViewMode = 'grid' | 'list';

const mount: Mount = (el, { preview }) => {
  const v = buildView(el, preview);
  const state = { cat: 'All' as Cat, sort: 'name' as SortKey, view: 'grid' as ViewMode, open: null as string | null };
  const byName = (slug: string) => MINERALS.find((m) => m.slug === slug)!;
  v.root.classList.toggle('is-preview', preview);

  // Only the pieces named here are animated. Everything inside them is swapped at the halfway point,
  // and swapAt keeps it visible meanwhile (the layout gotchas page: "Some elements are fading out").
  let layout!: ReturnType<typeof createLayout>;
  const scope = createScope({ root: el });
  scope.add(() => {
    layout = createLayout(v.root, {
      children: ['.tile', '.art', '.tile-cat', '.tile-name', '.tile-stats', '.scrim', '.card', '.hero-art', '.detail-cat', '.hero-name', '.detail-note', '.stat', '.close'],
      duration: 620,
      ease: 'inOutQuart',
      swapAt: { opacity: 1 },
      // Filtered-out tiles are display:none, so they leave and re-enter with these states.
      // Transform shorthands do not work in state params, hence the full transform strings.
      enterFrom: { transform: 'translateY(18px) scale(.82)', opacity: 0, duration: 520, ease: 'outBack' },
      leaveTo: { transform: 'translateY(-10px) scale(.8)', opacity: 0, duration: 380, ease: 'outQuad' },
    });
  });

  // Write the whole state to the DOM. This is the callback every update() runs between record and animate.
  const render = (): void => {
    const shown = MINERALS.filter((m) => state.cat === 'All' || m.category === state.cat);
    const order = [...MINERALS].sort(SORTS[state.sort]);
    order.forEach((m) => v.grid.append(v.tiles.get(m.slug)!));
    for (const m of MINERALS) v.tiles.get(m.slug)!.classList.toggle('is-filtered', !shown.includes(m));
    v.grid.classList.toggle('is-list', state.view === 'list');
    v.count.textContent = `${shown.length} of ${MINERALS.length} specimens`;
    const press = (list: HTMLButtonElement[], key: string, value: string): void =>
      list.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[key] === value)));
    press(v.chips, 'cat', state.cat);
    press(v.sorts, 'sort', state.sort);
    press(v.views, 'view', state.view);
  };
  render();

  const flow = (patch: Partial<typeof state>, delayStep: number, from: 'first' | 'last' = 'first'): void => {
    if (state.open) return;
    Object.assign(state, patch);
    layout.update(render, { delay: stagger(delayStep, { from }) });
  };
  const setCat = (cat: Cat) => cat !== state.cat && flow({ cat }, 38);
  const setSort = (sort: SortKey) => sort !== state.sort && flow({ sort }, 30);
  const setView = (view: ViewMode) => view !== state.view && flow({ view }, 22, view === 'list' ? 'first' : 'last');

  const timers = new Set<number>();
  const later = (ms: number, fn: () => void): void => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  const openItem = (slug: string): void => {
    if (state.open) return;
    state.open = slug;
    layout.update(
      () => {
        fillDetail(v, byName(slug));
        v.root.classList.add('is-open');
        v.tiles.get(slug)!.classList.add('is-open');
      },
      {
        duration: 720,
        ease: 'outExpo',
        // The detail's own rows have no twin in a tile, so they enter: staggered, after the hero has begun to move
        enterFrom: { transform: 'translateY(16px)', opacity: 0, delay: stagger(70, { start: 260 }), duration: 520, ease: 'outCubic' },
      },
    );
    // The tile that held focus is now hidden: keep focus inside the root so Escape works, then move it to Close
    if (!preview) {
      v.root.focus({ preventScroll: true });
      later(80, () => state.open === slug && v.close.focus({ preventScroll: true }));
    }
  };

  const closeItem = (): void => {
    const slug = state.open;
    if (!slug) return;
    state.open = null;
    layout.update(
      () => {
        v.root.classList.remove('is-open');
        const tile = v.tiles.get(slug)!;
        tile.classList.remove('is-open');
      },
      { duration: 560, ease: 'inOutQuart', leaveTo: { opacity: 0, duration: 200, delay: 0 } },
    );
    if (!preview) v.tiles.get(slug)!.focus({ preventScroll: true });
  };

  // Input: delegated clicks (touch included) and Escape on the focusable root, never on document
  const ac = new AbortController();
  const { signal } = ac;
  const on = (target: HTMLElement, type: string, fn: (e: Event) => void): void => target.addEventListener(type, fn, { signal });
  const hit = (e: Event, sel: string): HTMLElement | null => (e.target as HTMLElement).closest<HTMLElement>(sel);
  on(v.root, 'click', (e) => {
    const chip = hit(e, '.chip');
    const sortBtn = hit(e, '[data-sort]');
    const viewBtn = hit(e, '[data-view]');
    const tile = hit(e, '.tile');
    if (chip) setCat(chip.dataset.cat as Cat);
    else if (sortBtn) setSort(sortBtn.dataset.sort as SortKey);
    else if (viewBtn) setView(viewBtn.dataset.view as ViewMode);
    else if (tile && !state.open) openItem(tile.dataset.slug!);
    else if (hit(e, '.close') || (state.open && !hit(e, '.card'))) closeItem();
  });
  on(v.root, 'keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Escape' && state.open) {
      e.stopPropagation();
      closeItem();
    }
  });

  // Layout classes follow the stage size: narrow stages fill the stage with the detail card
  const fitNarrow = (): void => {
    v.root.classList.toggle('is-narrow', !preview && el.clientWidth < 640);
  };
  fitNarrow(); // once now, so a phone never paints the wide layout first
  const ro = new ResizeObserver(fitNarrow);
  ro.observe(el);

  // Preview: filter, sort, switch view, open a specimen, close it, reset, with no input
  const script = (): void => {
    const steps: [number, () => void][] = [
      [1400, () => setCat('Silicates')],
      [3000, () => setSort('size')],
      [4600, () => setView('list')],
      [6200, () => openItem(v.grid.querySelector<HTMLElement>('.tile:not(.is-filtered)')!.dataset.slug!)],
      [10400, closeItem],
      [11600, () => setView('grid')],
      [13000, () => setCat('All')],
      [14200, () => setSort('colour')],
      [15800, () => setSort('name')],
    ];
    steps.forEach(([ms, fn]) => later(ms, fn));
    later(17600, script);
  };
  if (preview) script();

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
    ac.abort();
    ro.disconnect();
    layout.revert();
    scope.revert();
    v.root.remove();
  };
};

export default mount;
