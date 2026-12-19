// Overlay controls for the full view: new mobile, colourway switch and a one-line hint
import type { Stage } from '../../shared/stage.ts';
import { PALETTES, paletteOf, type PaletteId } from './palettes.ts';

export interface Ui {
  /** Marks the chosen colourway and tints the controls to match the wall. */
  setPalette(id: PaletteId): void;
  /** Fades the hint out once the reader has found the shapes. */
  hush(): void;
}

export function createUi(stage: Stage, on: { fresh(): void; palette(id: PaletteId): void }): Ui {
  const root = stage.root;
  root.classList.add('hm-root');

  const bar = document.createElement('div');
  bar.className = 'hm-bar';
  const fresh = document.createElement('button');
  fresh.type = 'button';
  fresh.className = 'hm-btn';
  fresh.textContent = 'New mobile';
  fresh.title = 'N';
  fresh.addEventListener('click', () => on.fresh(), { signal: stage.signal });

  const group = document.createElement('div');
  group.className = 'hm-chips';
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', 'Colourway');
  const chips = PALETTES.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hm-btn hm-chip';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', p.label);
    b.title = `${p.label} (${i + 1})`;
    for (const s of p.shapes.slice(0, 3)) {
      const dot = document.createElement('i');
      dot.style.background = s.fill;
      b.append(dot);
    }
    const name = document.createElement('span');
    name.className = 'hm-name';
    name.textContent = p.label;
    b.append(name);
    b.addEventListener('click', () => on.palette(p.id), { signal: stage.signal });
    group.append(b);
    return b;
  });
  bar.append(fresh, group);

  const hint = document.createElement('div');
  hint.className = 'hm-hint';
  hint.textContent = 'Drag a shape and let go. Sweep a finger through to blow.';
  root.append(bar, hint);
  stage.onDispose(() => {
    bar.remove();
    hint.remove();
    root.classList.remove('hm-root');
  });

  return {
    setPalette(id) {
      const p = paletteOf(id);
      chips.forEach((c, i) => c.setAttribute('aria-checked', String(PALETTES[i]!.id === id)));
      root.style.setProperty('--hm-paper', p.wall[0]);
      root.style.setProperty('--hm-ink', p.ink);
    },
    hush() {
      hint.classList.add('hm-gone');
    },
  };
}
