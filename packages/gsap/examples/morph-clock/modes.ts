// Morph Clock: switching modes; the layout change is a Flip
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Live } from '../../shared/live.ts';
import { MODES, NAMES, type Mode, type Shell } from './shell.ts';

gsap.registerPlugin(Flip);

export interface Modes {
  readonly mode: Mode;
  /** True while a mode-change Flip is moving things. */
  flipping(): boolean;
  set(next: Mode, animate?: boolean): void;
  /** Moves the segmented control's pill to the current mode. */
  placePill(animate: boolean): void;
}

interface Opts {
  shell: Shell;
  live: Live;
  /** Everything the Flip should track besides the stage and bar: the dial and the laps. */
  panels: HTMLElement[];
  /** Runs after the layout classes change and before the Flip starts; the ring and numerals refit here. */
  onLayout(mode: Mode): void;
  /** Runs when a mode Flip finishes, so a resize that landed during it is applied. */
  onSettled(): void;
  /** The ring, which fades in over the Flip. */
  ring: Element;
}

export function createModes({ shell, live, panels, onLayout, onSettled, ring }: Opts): Modes {
  let mode: Mode = 'clock';
  let flip: gsap.core.Timeline | null = null;
  const targets = [shell.stage, shell.bar, ...panels];

  const api: Modes = {
    get mode() {
      return mode;
    },
    flipping: () => !!flip && flip.isActive(),
    placePill(animate) {
      const b = shell.segBtn[mode];
      const to = { x: b.offsetLeft, width: b.offsetWidth };
      if (animate) live.add(gsap.to(shell.pill, { ...to, duration: 0.5, ease: 'power3.out' }));
      else gsap.set(shell.pill, to);
    },
    set(next, animate = true) {
      if (next === mode) return;
      // A Flip that is still running is completed first, so the new state is measured from the settled layout
      Flip.killFlipsOf(targets);
      const state = Flip.getState(targets);
      shell.face.classList.replace(`is-${mode}`, `is-${next}`);
      mode = next;
      for (const m of MODES) {
        shell.segBtn[m].classList.toggle('on', m === next);
        shell.segBtn[m].setAttribute('aria-pressed', String(m === next));
      }
      shell.label.textContent = NAMES[next];
      onLayout(next);
      api.placePill(animate);
      if (!animate) return;
      live.add(gsap.fromTo(shell.label, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }));
      flip = Flip.from(state, {
        duration: 0.75,
        ease: 'power3.inOut',
        absoluteOnLeave: true,
        onComplete: onSettled,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.55, delay: 0.25, ease: 'back.out(1.5)', clearProps: 'transform,opacity' }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.3, ease: 'power2.in' }),
      });
      flip.fromTo(ring, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.35);
      live.add(flip);
    },
  };
  shell.segBtn.clock.classList.add('on');
  for (const m of MODES) shell.segBtn[m].setAttribute('aria-pressed', String(m === 'clock'));
  return api;
}
