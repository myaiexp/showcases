// Kanban Board: the board's state and every change to it (add, delete, move, filter, collapse, tabs), each one a Flip
import { gsap } from 'gsap';
import type { Live } from '../../shared/live.ts';
import { buildCard, drawCheck, resetCheck } from './card.ts';
import { createConfetti } from './confetti.ts';
import { COLS, MAX_CARDS, TASKS, type ColId, type TagId, type Task } from './data.ts';
import type { Shell } from './dom.ts';
import { createMotion } from './motion.ts';

export interface BoardHooks {
  create(card: HTMLElement): void;
  remove(card: HTMLElement): void;
  /** The card's transform was zeroed by hand: let the Draggable re-read it. */
  reset(card: HTMLElement): void;
}

export interface Board {
  shell: Shell;
  hooks: BoardHooks;
  cards(): HTMLElement[];
  visible(col: ColId): HTMLElement[];
  colOf(card: HTMLElement): ColId;
  isNarrow(): boolean;
  active(): ColId;
  /** The card count, not counting cards on their way out. */
  total(): number;
  settle(): void;
  add(col: ColId, o?: { focus?: boolean }): HTMLElement | null;
  remove(card: HTMLElement): void;
  /** Moves a card to the slot before `before` in `col` and Flips everything that shifted. */
  drop(card: HTMLElement, col: ColId, before: HTMLElement | null, o?: { follow?: boolean }): void;
  /** A card released over a tab: it shrinks into the tab, then moves there. */
  dropOnTab(card: HTMLElement, col: ColId): void;
  setFilter(tag: TagId | 'all'): void;
  toggleFold(col: ColId): void;
  setActive(col: ColId): void;
  showSlot(col: ColId, before: HTMLElement | null, exclude: HTMLElement | null): void;
  hideSlot(): void;
  hotTab(col: ColId | null): void;
  fit(): void;
  destroy(): void;
}

interface Opts {
  shell: Shell;
  live: Live;
  ctx: gsap.Context;
  preview: boolean;
}

export function createBoard({ shell, live, ctx, preview }: Opts): Board {
  const { colsEl, scroller, slot } = shell;
  let filter: TagId | 'all' = 'all';
  let narrow = false;
  let active: ColId = 'todo';
  let nextId = 1;
  const folded = new Set<ColId>();
  const hooks: BoardHooks = { create() {}, remove() {}, reset() {} };
  const confetti = createConfetti(shell.fx, live);

  const cards = (): HTMLElement[] => Array.from(colsEl.querySelectorAll<HTMLElement>('.kb-card'));
  const alive = (c: HTMLElement): boolean => !c.classList.contains('is-doomed');
  const colOf = (c: HTMLElement): ColId => (c.closest<HTMLElement>('.kb-col')!.dataset.col as ColId);
  const visible = (col: ColId): HTMLElement[] =>
    Array.from(shell.cols.get(col)!.list.children).filter((c): c is HTMLElement => c instanceof HTMLElement && alive(c) && c.style.display !== 'none');
  const total = (): number => cards().filter(alive).length;

  const motion = createMotion(cards, colsEl, live, (els) => {
    for (const el of els) {
      if (alive(el)) continue;
      hooks.remove(el);
      el.remove();
    }
    sync();
  });

  /** Brings every derived bit of the UI in line with the DOM: counts, classes, column widths. */
  function sync(): void {
    const all = cards().filter(alive);
    let done = 0;
    for (const c of COLS) {
      const refs = shell.cols.get(c.id)!;
      const n = all.filter((k) => colOf(k) === c.id).length;
      if (c.id === 'done') done = n;
      refs.count.textContent = String(n);
      shell.tabs.get(c.id)!.count.textContent = String(n);
      refs.el.classList.toggle('is-folded', folded.has(c.id) && !narrow);
      refs.el.classList.toggle('is-active', !narrow || active === c.id);
      refs.el.classList.toggle('is-empty', visible(c.id).length === 0);
      shell.tabs.get(c.id)!.el.classList.toggle('on', active === c.id);
      shell.tabs.get(c.id)!.el.setAttribute('aria-pressed', String(active === c.id));
      if (refs.add) refs.add.disabled = all.length >= MAX_CARDS;
      if (refs.fold) refs.fold.setAttribute('aria-label', `${folded.has(c.id) ? 'Expand' : 'Collapse'} ${c.title}`);
    }
    for (const k of all) k.classList.toggle('is-done', colOf(k) === 'done');
    colsEl.style.gridTemplateColumns = narrow ? 'minmax(0, 1fr)' : COLS.map((c) => (folded.has(c.id) ? '3.1rem' : 'minmax(0, 1fr)')).join(' ');
    shell.root.classList.toggle('is-narrow', narrow);
    shell.meta.textContent = `${all.length} cards \u00b7 ${done} done`;
    for (const [id, b] of shell.chips) {
      b.classList.toggle('on', id === filter);
      b.setAttribute('aria-pressed', String(id === filter));
    }
  }

  const applyFilter = (): void => {
    for (const c of cards()) if (alive(c)) c.style.display = filter === 'all' || c.dataset.tag === filter ? '' : 'none';
  };

  /** The first pool task not on the board, preferring the filtered tag. */
  const pick = (): Task | null => {
    const onBoard = new Set(cards().map((c) => c.dataset.task));
    const free = TASKS.filter((t) => !onBoard.has(t.title));
    return free.find((t) => filter === 'all' || t.tag === filter) ?? free[0] ?? null;
  };

  const board: Board = {
    shell,
    hooks,
    cards,
    visible,
    colOf,
    total,
    isNarrow: () => narrow,
    active: () => active,
    settle: motion.settle,
    add(col, o = {}) {
      const task = pick();
      if (!task || total() >= MAX_CARDS) return null;
      const card = buildCard(task, col, nextId++, !preview);
      scroller.scrollTop = 0;
      motion.run(() => {
        shell.cols.get(col)!.list.prepend(card);
        folded.delete(col);
        if (filter !== 'all' && task.tag !== filter) filter = 'all';
        applyFilter();
        if (narrow) active = col;
        sync();
        hooks.create(card);
      });
      if (o.focus) card.focus({ preventScroll: true });
      return card;
    },
    remove(card) {
      if (!alive(card)) return;
      card.classList.add('is-doomed');
      motion.run(() => {
        card.style.display = 'none';
        sync();
      });
    },
    drop(card, col, before, o = {}) {
      const from = colOf(card);
      const refocus = document.activeElement === card;
      let burst = { x: 0, y: 0 };
      motion.run(
        () => {
          gsap.set(card, { x: 0, y: 0, rotation: 0, scale: 1 });
          hooks.reset(card);
          shell.cols.get(col)!.list.insertBefore(card, before);
          folded.delete(col);
          if (o.follow && narrow) active = col;
          sync();
          if (col === 'done' && from !== 'done') resetCheck(card);
          const r = card.getBoundingClientRect();
          const base = shell.root.getBoundingClientRect();
          burst = { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top };
        },
        {
          duration: 0.6,
          onComplete: () => {
            card.style.zIndex = '';
            if (col !== 'done' || from === 'done') return;
            drawCheck(card, live);
            confetti.burst(burst.x, burst.y);
          },
        },
      );
      if (refocus) card.focus({ preventScroll: true });
    },
    dropOnTab(card, col) {
      const tab = shell.tabs.get(col)!.el.getBoundingClientRect();
      const r = card.getBoundingClientRect();
      const x = Number(gsap.getProperty(card, 'x'));
      const y = Number(gsap.getProperty(card, 'y'));
      live.add(
        gsap.to(card, {
          x: x + tab.left + tab.width / 2 - (r.left + r.width / 2),
          y: y + tab.top + tab.height / 2 - (r.top + r.height / 2),
          scale: 0.2,
          opacity: 0,
          duration: 0.28,
          ease: 'power2.in',
          onComplete: () => {
            gsap.set(card, { opacity: 1 });
            board.drop(card, col, null);
            const el = shell.tabs.get(col)!.el;
            live.add(gsap.fromTo(el, { scale: 1.12 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }));
          },
        }),
      );
    },
    setFilter(tag) {
      if (tag === filter) return;
      motion.run(() => {
        filter = tag;
        applyFilter();
        sync();
      });
    },
    toggleFold(col) {
      if (narrow) return;
      motion.run(
        () => {
          if (!folded.delete(col)) folded.add(col);
          sync();
        },
        { duration: 0.5 },
      );
    },
    setActive(col) {
      if (col === active) return;
      motion.run(() => {
        active = col;
        sync();
      });
    },
    showSlot(col, before, exclude) {
      const list = shell.cols.get(col)!.list.getBoundingClientRect();
      const s = scroller.getBoundingClientRect();
      const rest = visible(col).filter((c) => c !== exclude);
      const last = rest[rest.length - 1];
      const y = before ? before.getBoundingClientRect().top - 4 : last ? last.getBoundingClientRect().bottom + 2 : list.top + 2;
      const to = { x: list.left - s.left + scroller.scrollLeft, y: y - s.top + scroller.scrollTop, width: list.width };
      if (!slot.classList.contains('on')) {
        // Appearing: jump to the slot, then let later moves glide
        gsap.set(slot, to);
        slot.classList.add('on');
      } else {
        slotTo.x(to.x);
        slotTo.y(to.y);
        slotTo.width(to.width);
      }
    },
    hideSlot() {
      slot.classList.remove('on');
    },
    hotTab(col) {
      for (const [id, t] of shell.tabs) t.el.classList.toggle('is-over', id === col);
    },
    fit() {
      const w = shell.root.clientWidth;
      shell.root.classList.toggle('is-tiny', w < 420);
      if ((w < 560) === narrow) return;
      narrow = w < 560;
      // Cards a tab switch faded out sit at opacity 0 inside a hidden column: show them as they were
      gsap.set(cards(), { clearProps: 'opacity,scale' });
      sync();
    },
    destroy() {
      confetti.destroy();
      shell.root.remove();
    },
  };

  // Long-lived: made in the context so revert() takes them with it
  const slotTo = ctx.add(() => ({
    x: gsap.quickTo(slot, 'x', { duration: 0.18, ease: 'power3.out' }),
    y: gsap.quickTo(slot, 'y', { duration: 0.18, ease: 'power3.out' }),
    width: gsap.quickTo(slot, 'width', { duration: 0.18, ease: 'power3.out' }),
  }));

  for (const t of TASKS) {
    if (!t.start || (preview && cards().length >= 12)) continue;
    shell.cols.get(t.start)!.list.append(buildCard(t, t.start, nextId++, !preview));
  }
  sync();
  board.fit();
  return board;
}
