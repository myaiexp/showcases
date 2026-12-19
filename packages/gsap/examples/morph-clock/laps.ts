// Morph Clock: the stopwatch lap list, bounded and moved by Flip
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Live } from '../../shared/live.ts';
import { fmt } from './watch.ts';

gsap.registerPlugin(Flip);

export const MAX_LAPS = 8;

export interface Laps {
  root: HTMLElement;
  /** Adds a lap row on top; the oldest beyond the last eight leaves. */
  add(split: number, total: number): void;
  clear(): void;
  /** Completes any Flip still moving the rows. */
  settle(): void;
}

export function createLaps(host: HTMLElement, live: Live): Laps {
  const root = document.createElement('div');
  root.className = 'laps';
  root.innerHTML = '<div class="laps-head"><span>Laps</span><span class="laps-count"></span></div><ul class="laps-list"></ul><p class="laps-empty">Press lap to mark a split.</p>';
  host.append(root);
  const list = root.querySelector<HTMLElement>('.laps-list')!;
  const count = root.querySelector<HTMLElement>('.laps-count')!;
  let n = 0;

  const rows = (): HTMLElement[] => Array.from(list.children) as HTMLElement[];
  const sweep = (): void => {
    for (const r of rows()) if (r.classList.contains('is-gone')) r.remove();
  };
  const sync = (): void => {
    const shown = rows().filter((r) => !r.classList.contains('is-gone')).length;
    root.classList.toggle('has-rows', shown > 0);
    count.textContent = n ? `${n} total` : '';
  };
  const leave = (els: Element[]): gsap.core.Tween =>
    gsap.to(els, { opacity: 0, x: 18, duration: 0.3, stagger: 0.04, ease: 'power2.in', onComplete: () => els.forEach((e) => e.remove()) });

  const api: Laps = {
    root,
    settle() {
      // Completes each running Flip and its enter/leave tweens, so the next getState measures the final layout
      Flip.killFlipsOf(rows());
      sweep();
    },
    add(split, total) {
      api.settle();
      const state = Flip.getState(rows());
      n += 1;
      const li = document.createElement('li');
      li.innerHTML = `<b>${String(n).padStart(2, '0')}</b><span class="split">${fmt(split)}</span><span class="total">${fmt(total)}</span>`;
      list.prepend(li);
      const kept = rows();
      for (const old of kept.slice(MAX_LAPS)) old.classList.add('is-gone');
      sync();
      live.add(
        Flip.from(state, {
          duration: 0.55,
          ease: 'power3.out',
          absoluteOnLeave: true,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: -16, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.7)', clearProps: 'transform,opacity' }),
          onLeave: leave,
        }),
      );
    },
    clear() {
      api.settle();
      n = 0;
      const all = rows();
      if (!all.length) return sync();
      const state = Flip.getState(all);
      for (const r of all) r.classList.add('is-gone');
      sync();
      live.add(Flip.from(state, { duration: 0.4, absoluteOnLeave: true, onLeave: leave }));
    },
  };
  sync();
  return api;
}
