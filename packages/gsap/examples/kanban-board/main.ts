// Kanban Board: a sprint board; Draggable moves the cards, Flip animates every shift, Physics2D celebrates
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { createBoard } from './board.ts';
import { createDragger } from './drag.ts';
import { buildShell } from './dom.ts';
import { bindInput } from './input.ts';
import { startPreview } from './preview.ts';
import './style.css';
import './card.css';
import './chrome.css';

const mount: Mount = (el, { preview, signal }) => {
  const shell = buildShell(el, preview);

  // Per-input tweens (Flips, drops, confetti) stay outside the context and go through live;
  // the context holds only the slot's quickTos; Draggables are made outside it and killed by the dragger
  const live = createLive();
  const ctx = gsap.context(() => {}, el);
  const board = createBoard({ shell, live, ctx, preview });

  const ro = new ResizeObserver(() => board.fit());
  ro.observe(el);

  let dragger: ReturnType<typeof createDragger> | null = null;
  if (preview) {
    startPreview(board, live);
  } else {
    dragger = createDragger({ board, live });
    bindInput(board, el, signal);
  }

  return () => {
    live.kill();
    ctx.revert();
    dragger?.destroy();
    Flip.killFlipsOf(board.cards(), false);
    ro.disconnect();
    el.removeAttribute('tabindex');
    el.style.outline = '';
    board.destroy();
  };
};

export default mount;
