// Kanban Board: the preview script; cards drag themselves across the board and drop with the same Flip
import { gsap } from 'gsap';
import type { Live } from '../../shared/live.ts';
import type { Board } from './board.ts';
import { COLS, type ColId } from './data.ts';

// Each step: from this column to that one, landing at this row
const MOVES: [ColId, ColId, number][] = [
  ['todo', 'doing', 1],
  ['doing', 'done', 0],
  ['done', 'todo', 0],
];

export function startPreview(board: Board, live: Live): void {
  let n = 0;

  const lift = (card: HTMLElement): void => {
    card.classList.add('is-drag');
    card.style.zIndex = '60';
    live.add(gsap.to(card, { rotation: 4, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }));
  };

  /** A phone-width board shows one column: the card slides onto a tab, then the tab opens. */
  const toTab = (card: HTMLElement): void => {
    const to = COLS.find((c) => c.id !== board.active() && c.id !== 'done')!.id;
    lift(card);
    live.add(
      gsap.to(card, {
        scale: 1.04,
        y: -6,
        duration: 0.4,
        ease: 'power2.out',
        onComplete: () => {
          card.classList.remove('is-drag');
          board.dropOnTab(card, to);
          live.add(gsap.delayedCall(1.5, () => board.setActive(to)));
        },
      }),
    );
  };

  const step = (): void => {
    board.settle();
    const [from, to, row] = MOVES[n++ % MOVES.length]!;
    const card = board.isNarrow() ? board.visible(board.active())[0] : board.visible(from)[0];
    if (!card) return;
    if (board.isNarrow()) return toTab(card);

    const rest = board.visible(to);
    const before = rest[row] ?? null;
    const last = rest[rest.length - 1];
    const list = board.shell.cols.get(to)!.list.getBoundingClientRect();
    const at = card.getBoundingClientRect();
    const top = before ? before.getBoundingClientRect().top : last ? last.getBoundingClientRect().bottom + 8 : list.top;
    board.showSlot(to, before, card);
    lift(card);
    live.add(
      gsap.to(card, {
        x: list.left - at.left,
        y: top - at.top,
        scale: 1.05,
        duration: 1.1,
        ease: 'power2.inOut',
        onComplete: () => {
          card.classList.remove('is-drag');
          board.hideSlot();
          board.drop(card, to, before);
        },
      }),
    );
  };

  // One repeating timeline, created outside the context: its callbacks start Flips and tweens,
  // and in a context each of those would be filed there for good. live kills it on cleanup.
  live.add(gsap.timeline({ repeat: -1, delay: 0.9 }).call(step, [], 0).to({}, { duration: 3.6 }));
}
