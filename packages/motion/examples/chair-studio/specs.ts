// Spec panel: scroll progress (container) steers the camera
import { scroll } from 'motion';
import { CHAPTERS } from './data.ts';
import { chapterAt, poseAt } from './logic.ts';
import type { Views } from './views.ts';

export interface Specs {
  /** Starts the scroll link; call inside the piece's one scopeMotion. */
  gestures(): void;
}

/** `onMove` runs when a scroll moved the camera, so the view buttons can let go of their preset. */
export function buildSpecs(scroller: HTMLElement, views: Views, signal: AbortSignal, onMove: () => void): Specs {
  scroller.innerHTML = CHAPTERS.map(
    (c, i) => `<section class="cs-chap" data-i="${i}">
      <button type="button" class="cs-chap-h" data-go="${i}"><em>${String(i + 1).padStart(2, '0')}</em>${c.title}</button>
      <p>${c.lead}</p>
      <dl>${c.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </section>`,
  ).join('');
  const sections = [...scroller.querySelectorAll<HTMLElement>('.cs-chap')];
  const poses = CHAPTERS.map((c) => c.pose);

  scroller.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-go]');
    if (!b) return;
    // Chapter i sits at progress i / (n - 1) of the scroll range.
    const range = scroller.scrollHeight - scroller.clientHeight;
    scroller.scrollTo({ top: (Number(b.dataset.go) / (CHAPTERS.length - 1)) * range, behavior: 'smooth' });
  }, { signal });

  let last = 0;
  let active = 0;
  sections[0]!.classList.add('is-on');
  return {
    gestures() {
      // Progress 0..1 of the scroller's own scroll, not the page's: `container` names it.
      scroll((progress: number) => {
        if (Math.abs(progress - last) < 0.0005) return;
        last = progress;
        views.go(poseAt(progress, poses), 'follow');
        onMove();
        const at = chapterAt(progress, CHAPTERS.length);
        if (at === active) return;
        sections[active]!.classList.remove('is-on');
        sections[at]!.classList.add('is-on');
        active = at;
      }, { container: scroller });
    },
  };
}
