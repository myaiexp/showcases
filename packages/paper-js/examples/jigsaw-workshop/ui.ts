// Overlay controls for the full view: piece count, new picture, shuffle, progress
import type { Stage } from '../../shared/stage.ts';

export interface Ui {
  update(done: number, total: number): void;
  /** Height the bar takes at the top of the canvas, in CSS px. */
  height(): number;
}

interface Handlers {
  count(n: number): void;
  picture(): void;
  shuffle(): void;
}

const COUNTS = [12, 24, 48];

function button(text: string, cls: string, label?: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = text;
  if (label) b.setAttribute('aria-label', label);
  return b;
}

export function createUi(stage: Stage, initial: number, on: Handlers): Ui {
  const bar = document.createElement('div');
  bar.className = 'jw-bar';
  const sizes = document.createElement('div');
  sizes.className = 'jw-sizes';
  sizes.setAttribute('role', 'group');
  sizes.setAttribute('aria-label', 'Number of pieces');
  const sizeButtons = COUNTS.map((n) => {
    const b = button(String(n), 'jw-size', `${n} pieces`);
    b.setAttribute('aria-pressed', String(n === initial));
    b.addEventListener('click', () =>
      stage.run(() => {
        for (const o of sizeButtons) o.setAttribute('aria-pressed', String(o === b));
        on.count(n);
      }),
    );
    sizes.append(b);
    return b;
  });
  const picture = button('New picture', 'jw-btn');
  picture.addEventListener('click', () => stage.run(on.picture));
  const shuffle = button('Shuffle', 'jw-btn');
  shuffle.addEventListener('click', () => stage.run(on.shuffle));
  const read = document.createElement('span');
  read.className = 'jw-read';
  read.setAttribute('aria-live', 'polite');
  bar.append(sizes, picture, shuffle, read);
  stage.frame.append(bar);
  return {
    update(done, total) {
      read.textContent = `${done} / ${total}`;
      bar.classList.toggle('jw-done', total > 0 && done === total);
    },
    height: () => bar.offsetHeight + 12,
  };
}
