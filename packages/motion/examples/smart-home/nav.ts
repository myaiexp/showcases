// Which room is open: the layout animation between the room grid and a room, the selection ring, the panel fades
import type { MotionValue } from 'motion';
import type { Ctx } from './ctx.ts';
import type { RoomView } from './room-panel.ts';

export interface Nav {
  /** Opens room `i`: from the grid (compact) or switching rooms. */
  select(i: number): void;
  /** Back to the grid; does nothing in the wide layout, where a room is always open. */
  close(): void;
  /** -1 while the grid is showing. */
  current(): number;
  /** Switches layout without animating; a wide panel always shows a room. */
  setWide(wide: boolean): void;
}

const SPRING = { type: 'spring', visualDuration: 0.55, bounce: 0.14 } as const;
const FADE = { type: 'spring', visualDuration: 0.45, bounce: 0.12 } as const;
/** Tile corner radius (px) in the grid, in the compact chip row and in the wide list. */
const RADIUS = { grid: 22, chip: 14, wide: 18 } as const;

export function createNav(root: HTMLElement, views: RoomView[], radius: MotionValue<number>, ctx: Ctx): Nav {
  const { live } = ctx;
  let wide = false;
  let view: 'grid' | 'room' = 'grid';
  let idx = -1;

  const radiusFor = (v: 'grid' | 'room'): number => (wide ? RADIUS.wide : v === 'room' ? RADIUS.chip : RADIUS.grid);

  /** The state itself, no animation: used inside layout updates and for instant switches. */
  const set = (nextView: 'grid' | 'room', i: number): void => {
    view = nextView;
    idx = nextView === 'room' ? i : -1;
    root.dataset.view = view;
    root.dataset.room = String(idx);
    root.querySelector('.sh-sel')?.remove();
    views.forEach((v, k) => {
      v.tile.setAttribute('aria-pressed', String(k === idx));
      v.panel.inert = k !== idx;
    });
    if (idx >= 0) {
      const sel = document.createElement('i');
      sel.className = 'sh-sel';
      sel.setAttribute('data-layout-id', 'sel');
      views[idx]!.tile.append(sel);
    }
  };

  const fadePanels = (from: number, to: number, origin?: string): void => {
    if (from >= 0 && from !== to) live.slot(`panel-${from}`).animate(views[from]!.panel, { opacity: 0 }, { duration: 0.15 });
    if (to >= 0) {
      const p = views[to]!.panel;
      if (origin) p.style.transformOrigin = origin;
      live.slot(`panel-${to}`).animate(p, { opacity: [0, 1], y: [18, 0], scale: [origin ? 0.9 : 0.98, 1] }, FADE);
    }
  };

  const go = (nextView: 'grid' | 'room', i: number, origin?: string): void => {
    const from = idx;
    // The state is settled now; set() writes it to the DOM inside the layout update.
    view = nextView;
    idx = nextView === 'room' ? i : -1;
    live.slot('sh:layout').layout(root, () => set(nextView, i), SPRING).shared('sel', SPRING);
    live.slot('sh:radius').animate(radius, radiusFor(nextView), SPRING);
    fadePanels(from, nextView === 'room' ? i : -1, origin);
  };

  return {
    select(i) {
      if (i === idx) return;
      let origin: string | undefined;
      if (view === 'grid') {
        // The panel grows from where its tile was: a point in the panel's own coordinates.
        const t = views[i]!.tile.getBoundingClientRect();
        const p = views[i]!.panel.getBoundingClientRect();
        origin = `${t.left + t.width / 2 - p.left}px ${t.top + t.height / 2 - p.top}px`;
      }
      go('room', i, origin);
    },
    close() {
      if (wide || view === 'grid') return;
      go('grid', -1);
    },
    current: () => idx,
    setWide(next) {
      wide = next;
      if (wide && view === 'grid') set('room', 0);
      else set(view, idx);
      views.forEach((v, k) => {
        v.panel.style.opacity = k === idx ? '1' : '0';
        v.panel.style.transform = '';
      });
      radius.set(radiusFor(view));
    },
  };
}
