// The "friend is typing" bubble: three dots that bounce in a staggered, mirrored repeat
import { stagger } from 'motion';
import type { Live } from '../../shared/live.ts';

export interface Typing {
  el: HTMLElement;
  start(): void;
  stop(): void;
}

export function buildTyping(live: Live): Typing {
  const el = document.createElement('div');
  el.className = 'ct-row theirs ct-typing';
  el.setAttribute('data-layout', '');
  el.innerHTML = '<div class="ct-bub"><div class="ct-card" role="status" aria-label="typing"><i></i><i></i><i></i></div></div>';
  const dots = [...el.querySelectorAll<HTMLElement>('i')];
  return {
    el,
    start() {
      live.slot('typing:dots').animate(dots, { y: [0, -5] }, { duration: 0.42, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', delay: stagger(0.13) });
    },
    stop() {
      // A finished stub on the slot stops the looping dots.
      live.slot('typing:dots').track({ stop: () => undefined, finished: Promise.resolve() });
    },
  };
}
