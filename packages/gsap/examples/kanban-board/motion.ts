// Kanban Board: one place that runs a Flip for any change to the cards (capture, mutate, play)
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Live } from '../../shared/live.ts';

gsap.registerPlugin(Flip);

export interface Motion {
  /** Captures every card, runs `mutate`, then Flips them from the old state to the new one. */
  run(mutate: () => void, vars?: Partial<Flip.FromToVars>): gsap.core.Timeline;
  /** Completes and kills any Flip still running on the cards. */
  settle(): void;
}

const fadeIn = (els: Element[]): gsap.core.Tween =>
  gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, delay: 0.2, stagger: 0.03, ease: 'back.out(1.5)' });

export function createMotion(cards: () => HTMLElement[], hold: HTMLElement, live: Live, onLeaveDone: (els: HTMLElement[]) => void): Motion {
  const settle = (): void => {
    // killFlipsOf forces each Flip to its end first, so the next getState measures a settled board
    Flip.killFlipsOf(cards());
    hold.style.minHeight = '';
  };
  return {
    settle,
    run(mutate, vars = {}) {
      settle();
      // absolute Flips pull cards out of flow, so keep the board as tall as it was while they play
      hold.style.minHeight = `${hold.offsetHeight}px`;
      const state = Flip.getState(cards());
      mutate();
      const done = vars.onComplete;
      const flip = Flip.from(state, {
        duration: 0.55,
        ease: 'power3.inOut',
        absolute: true,
        targets: cards(),
        onEnter: fadeIn,
        onLeave: (els) =>
          gsap.to(els, { opacity: 0, scale: 0.8, duration: 0.3, ease: 'power2.in', onComplete: () => onLeaveDone(els as HTMLElement[]) }),
        ...vars,
        onComplete: () => {
          hold.style.minHeight = '';
          done?.call(flip);
        },
      });
      return live.add(flip);
    },
  };
}
