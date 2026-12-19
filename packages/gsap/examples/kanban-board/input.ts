// Kanban Board: taps and keys. Every shortcut has a button too, and keys listen on the focusable root
import type { Board } from './board.ts';
import { COLS, type ColId, type TagId } from './data.ts';

const ORDER: ColId[] = COLS.map((c) => c.id);

/** Moves a card one column over (keeping its row where it can) or one row up or down. */
function step(board: Board, card: HTMLElement, dCol: number, dRow: number): void {
  const col = board.colOf(card);
  const rows = board.visible(col);
  const i = rows.indexOf(card);
  if (dCol) {
    const to = ORDER[ORDER.indexOf(col) + dCol];
    if (!to) return;
    board.drop(card, to, board.visible(to)[Math.min(i, board.visible(to).length)] ?? null, { follow: true });
  } else if (dRow < 0) {
    if (i > 0) board.drop(card, col, rows[i - 1]!);
  } else {
    const next = rows[i + 1];
    if (next) board.drop(card, col, next.nextElementSibling as HTMLElement | null);
  }
  card.focus({ preventScroll: true });
}

function remove(board: Board, card: HTMLElement, root: HTMLElement): void {
  const rows = board.visible(board.colOf(card));
  const i = rows.indexOf(card);
  const keep = rows[i + 1] ?? rows[i - 1];
  board.remove(card);
  (keep ?? root).focus({ preventScroll: true });
}

export function bindInput(board: Board, root: HTMLElement, signal: AbortSignal): void {
  const on = (t: EventTarget, type: string, fn: (e: Event) => void): void => t.addEventListener(type, fn, { signal });
  const { shell } = board;

  on(shell.root, 'click', (e) => {
    const t = e.target as Element;
    const filter = t.closest<HTMLElement>('[data-filter]');
    const tab = t.closest<HTMLElement>('[data-tab]');
    const add = t.closest<HTMLElement>('[data-add]');
    const fold = t.closest<HTMLElement>('[data-fold]');
    const act = t.closest<HTMLElement>('[data-act]');
    if (filter) board.setFilter(filter.dataset.filter as TagId | 'all');
    else if (tab) board.setActive(tab.dataset.tab as ColId);
    else if (add) board.add(add.dataset.add as ColId, { focus: true });
    else if (fold) board.toggleFold(fold.dataset.fold as ColId);
    else if (act) {
      const card = act.closest<HTMLElement>('.kb-card');
      if (!card) return;
      if (act.dataset.act === 'delete') remove(board, card, root);
      else step(board, card, act.dataset.act === 'left' ? -1 : 1, 0);
    }
  });

  // The piece takes the keys while it has focus; a tap anywhere in it focuses it
  root.tabIndex = 0;
  root.style.outline = 'none';
  on(root, 'pointerdown', (e) => {
    if (!(e.target as Element).closest('.kb-card')) root.focus({ preventScroll: true });
  });
  on(root, 'keydown', (e) => {
    const k = e as KeyboardEvent;
    if (k.metaKey || k.ctrlKey || k.altKey) return;
    const card = k.target instanceof Element ? k.target.closest<HTMLElement>('.kb-card') : null;
    if (k.key.toLowerCase() === 'n') board.add(board.isNarrow() ? board.active() : 'todo', { focus: true });
    else if (!card) return;
    else if (k.key === 'ArrowLeft') step(board, card, -1, 0);
    else if (k.key === 'ArrowRight') step(board, card, 1, 0);
    else if (k.key === 'ArrowUp') step(board, card, 0, -1);
    else if (k.key === 'ArrowDown') step(board, card, 0, 1);
    else if (k.key === 'Delete' || k.key === 'Backspace') remove(board, card, root);
    else return;
    k.preventDefault();
  });
}
