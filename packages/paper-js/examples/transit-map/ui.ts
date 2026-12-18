// The readout line under the map and, in the full view, the New city and Clear route buttons
import type { Stage } from '../../shared/stage.ts';
import type { Status } from './map.ts';

export interface Ui {
  set(status: Status): void;
  /** Height the bar takes at the bottom of the canvas, in CSS px. */
  height(): number;
  /** Calls `fn` when the bar is first observed and whenever its height changes (a long readout wraps). */
  onHeight(fn: () => void): void;
}

interface Handlers {
  newCity(): void;
  clear(): void;
}

function button(text: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tm-btn';
  b.textContent = text;
  return b;
}

export function createUi(stage: Stage, on: Handlers | null): Ui {
  const bar = document.createElement('div');
  bar.className = 'tm-bar';
  const read = document.createElement('div');
  read.className = 'tm-read';
  const dots = document.createElement('span');
  dots.className = 'tm-dots';
  const text = document.createElement('span');
  text.className = 'tm-text';
  text.setAttribute('aria-live', 'polite');
  read.append(dots, text);
  bar.append(read);
  let clear: HTMLButtonElement | null = null;
  if (on) {
    const fresh = button('New city');
    fresh.addEventListener('click', () => stage.run(on.newCity));
    clear = button('Clear route');
    clear.disabled = true;
    clear.addEventListener('click', () => stage.run(on.clear));
    const group = document.createElement('div');
    group.className = 'tm-btns';
    group.append(fresh, clear);
    bar.append(group);
  } else bar.classList.add('tm-card');
  stage.frame.append(bar);
  return {
    set(s) {
      text.textContent = s.text;
      dots.replaceChildren(
        ...s.colors.map((c) => {
          const d = document.createElement('i');
          d.style.background = c;
          return d;
        }),
      );
      if (clear) clear.disabled = !s.active;
    },
    height: () => bar.offsetHeight,
    onHeight(fn) {
      if (typeof ResizeObserver === 'undefined') return;
      // Fires once on observe, then on each change: the caller compares with the inset it laid out with.
      const ro = new ResizeObserver(() => {
        if (!stage.disposed) stage.run(fn);
      });
      ro.observe(bar);
      stage.onDispose(() => ro.disconnect());
    },
  };
}
