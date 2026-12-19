// Overlay for the full view: title, mirror count, turn and new-glass buttons
import type { Stage } from '../../shared/stage.ts';

export const MIRRORS = [3, 4, 6, 8] as const;
export type Mirrors = (typeof MIRRORS)[number];

export interface Ui {
  setMirrors(m: Mirrors): void;
  /** Wide spaces keep the controls in a column beside the circle, tall ones under it. */
  setShape(wide: boolean): void;
}

export interface UiActions {
  mirrors(m: Mirrors): void;
  fresh(): void;
  turn(dir: -1 | 1): void;
}

function button(text: string, label: string, cls = 'kd-btn'): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = text;
  b.setAttribute('aria-label', label);
  return b;
}

export function createUi(stage: Stage, on: UiActions, first: Mirrors): Ui {
  const { signal } = stage;
  const title = document.createElement('div');
  title.className = 'kd-title';
  title.innerHTML = '<b>Kaleidoscope</b><span>Drag to turn the tube. Glass tumbles, mirrors multiply it.</span>';

  const bar = document.createElement('div');
  bar.className = 'kd-bar';
  const set = document.createElement('div');
  set.className = 'kd-set';
  set.setAttribute('role', 'group');
  set.setAttribute('aria-label', 'Mirrors');
  const marks = new Map<Mirrors, HTMLButtonElement>();
  for (const m of MIRRORS) {
    const b = button(String(m), `${m} mirrors`, 'kd-btn kd-num');
    b.addEventListener('click', () => on.mirrors(m), { signal });
    marks.set(m, b);
    set.append(b);
  }
  const left = button('\u21BA', 'Turn the tube left');
  const right = button('\u21BB', 'Turn the tube right');
  const fresh = button('New glass', 'Pour a fresh set of glass', 'kd-btn kd-wide');
  left.addEventListener('click', () => on.turn(-1), { signal });
  right.addEventListener('click', () => on.turn(1), { signal });
  fresh.addEventListener('click', () => on.fresh(), { signal });
  const label = document.createElement('span');
  label.className = 'kd-label';
  label.textContent = 'Mirrors';
  bar.append(label, set, left, right, fresh);

  stage.root.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') on.turn(-1);
      else if (e.key === 'ArrowRight') on.turn(1);
      else if (e.key === 'n' || e.key === 'N') on.fresh();
      else if (e.key >= '3' && e.key <= '8' && MIRRORS.includes(Number(e.key) as Mirrors)) on.mirrors(Number(e.key) as Mirrors);
      else return;
      e.preventDefault();
    },
    { signal: stage.signal },
  );
  stage.root.append(title, bar);
  stage.onDispose(() => {
    title.remove();
    bar.remove();
  });

  const ui: Ui = {
    setMirrors(m) {
      for (const [k, b] of marks) b.setAttribute('aria-pressed', String(k === m));
    },
    setShape(wide) {
      stage.root.dataset.shape = wide ? 'wide' : 'tall';
    },
  };
  ui.setMirrors(first);
  return ui;
}
