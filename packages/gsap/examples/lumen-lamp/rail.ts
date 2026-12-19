// Lumen: the chapter rail, a column of dots that follows the scroll and jumps to a chapter's label
import { CHAPTERS } from './copy.ts';

export interface Rail {
  el: HTMLElement;
  /** Marks one chapter's dot as current; does nothing if it already is. */
  setActive(index: number): void;
}

export function buildRail(onJump: (index: number) => void, signal: AbortSignal): Rail {
  const el = document.createElement('nav');
  el.className = 'lm-rail';
  el.setAttribute('aria-label', 'Chapters');
  const dots = CHAPTERS.map((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lm-dot';
    b.setAttribute('aria-label', c.name);
    const name = document.createElement('span');
    name.textContent = c.name;
    b.append(name);
    b.addEventListener('click', () => onJump(i), { signal });
    el.append(b);
    return b;
  });
  let current = -1;
  return {
    el,
    setActive(index) {
      if (index === current) return;
      current = index;
      dots.forEach((d, i) => {
        d.classList.toggle('is-on', i === index);
        if (i === index) d.setAttribute('aria-current', 'step');
        else d.removeAttribute('aria-current');
      });
    },
  };
}
