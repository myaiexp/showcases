// Overlay for the full view: title, Reglaze and Hammer buttons, a count of loose shards
import type { Stage } from '../../shared/stage.ts';

export interface Ui {
  /** Shows how many shards are loose and how much of the glass still stands. */
  update(loose: number, intact: number): void;
}

function button(text: string, label: string, key: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sh-btn';
  b.setAttribute('aria-label', label);
  const k = document.createElement('kbd');
  k.textContent = key;
  b.append(text, k);
  return b;
}

export function createUi(stage: Stage, on: { reglaze(): void; hammer(heavy: boolean): void }): Ui {
  const title = document.createElement('div');
  title.className = 'sh-title';
  title.innerHTML = '<b>Shatter</b><span>Tap the glass. Tap what is left.</span>';

  const bar = document.createElement('div');
  bar.className = 'sh-bar';
  const reglaze = button('Reglaze', 'Slide in a fresh pane', 'R');
  const hammer = button('Hammer', 'Strike harder: a wider break', 'H');
  hammer.setAttribute('aria-pressed', 'false');
  const count = document.createElement('span');
  count.className = 'sh-count';
  count.setAttribute('aria-live', 'off');
  bar.append(reglaze, hammer, count);

  let heavy = false;
  const toggle = (): void => {
    heavy = !heavy;
    hammer.setAttribute('aria-pressed', String(heavy));
    on.hammer(heavy);
  };
  reglaze.addEventListener('click', () => on.reglaze(), { signal: stage.signal });
  hammer.addEventListener('click', toggle, { signal: stage.signal });
  stage.root.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'r' || e.key === 'R') on.reglaze();
      else if (e.key === 'h' || e.key === 'H') toggle();
    },
    { signal: stage.signal },
  );
  stage.root.append(title, bar);
  stage.onDispose(() => {
    title.remove();
    bar.remove();
  });

  let last = '';
  return {
    update(loose, intact) {
      const text = `${loose} loose · ${Math.round(intact * 100)}% standing`;
      if (text === last) return;
      last = text;
      count.textContent = text;
    },
  };
}
