// Museum Wing inspect: a painting Flips from its wall into a centred view over a dimmed hall, and back
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Slot } from './hall.ts';
import type { Live } from '../../shared/live.ts';

gsap.registerPlugin(Flip);

export interface Inspector {
  open(i: number): void;
  close(): void;
  readonly index: number;
}

export function createInspector(root: HTMLElement, slots: Slot[], live: Live, signal: AbortSignal): Inspector {
  const dim = document.createElement('div');
  dim.className = 'mw-dim';
  const lens = document.createElement('div');
  lens.className = 'mw-lens';
  const cap = document.createElement('div');
  cap.className = 'mw-cap';
  lens.append(cap);
  root.append(dim, lens);

  let index = -1;
  let fade: gsap.core.Tween | undefined;
  let capTween: gsap.core.Tween | undefined;

  const fadeDim = (to: number, duration: number): void => {
    fade?.kill();
    fade = live.add(gsap.to(dim, { opacity: to, duration, ease: 'power1.out' }));
  };

  const inspector: Inspector = {
    get index() {
      return index;
    },
    open(i) {
      const slot = slots[i];
      if (!slot || index >= 0) return;
      index = i;
      Flip.killFlipsOf(slot.frame); // a closing flip of this painting finishes first
      const state = Flip.getState(slot.frame);
      const d = slot.data;
      cap.innerHTML = '';
      const parts: [string, string][] = [
        ['mw-cap-title', d.title],
        ['mw-cap-by', `${d.artist}, ${d.year}`],
        ['mw-cap-med', `${d.medium}. ${d.movement}.`],
        ['mw-cap-note', d.note],
      ];
      for (const [cls, s] of parts) {
        const p = document.createElement('p');
        p.className = cls;
        p.textContent = s;
        cap.append(p);
      }
      lens.append(slot.frame);
      lens.classList.add('open');
      slot.frame.setAttribute('aria-label', `Close ${d.title}`);
      live.add(Flip.from(state, { duration: 0.65, ease: 'power3.inOut', scale: true }));
      fadeDim(1, 0.45);
      capTween?.kill();
      capTween = live.add(gsap.fromTo(cap, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.4, ease: 'power2.out' }));
    },
    close() {
      const slot = slots[index];
      if (!slot) return;
      index = -1;
      Flip.killFlipsOf(slot.frame);
      const state = Flip.getState(slot.frame);
      slot.drift.append(slot.frame);
      lens.classList.remove('open');
      slot.frame.setAttribute('aria-label', `Inspect ${slot.data.title} by ${slot.data.artist}`);
      slot.el.classList.add('lift');
      live.add(Flip.from(state, { duration: 0.55, ease: 'power3.inOut', scale: true, onComplete: () => slot.el.classList.remove('lift') }));
      fadeDim(0, 0.5);
      capTween?.kill();
      capTween = live.add(gsap.to(cap, { opacity: 0, duration: 0.2 }));
    },
  };

  const shut = (): void => inspector.close();
  dim.addEventListener('click', shut, { signal });
  lens.addEventListener('click', () => index >= 0 && inspector.close(), { signal });
  return inspector;
}
