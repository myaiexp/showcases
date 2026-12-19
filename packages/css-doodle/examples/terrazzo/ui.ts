// Terrazzo's plaque and, in the full view, the dock with mix chips, binder swatches and the Pour button
import { BINDERS, MIXES, type Binder, type Mix } from './slab.ts';

export interface Dock {
  setMix(mix: Mix): void;
  setBinder(hex: string): void;
  setSlab(n: number): void;
  resize(width: number): void;
}

export interface DockHandlers {
  mix(m: Mix): void;
  binder(b: Binder): void;
  pour(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export function createDock(root: HTMLElement, on: DockHandlers, signal: AbortSignal): Dock {
  const plaque = el('div', 'tz-plaque');
  const name = el('b', 'tz-name', 'Terrazzo');
  const meta = el('span', 'tz-meta');
  plaque.append(name, meta);

  const dock = el('div', 'tz-dock');
  const mixes = el('div', 'tz-group');
  mixes.setAttribute('role', 'group');
  mixes.setAttribute('aria-label', 'Stone mix');
  const mixBtns = new Map<string, HTMLButtonElement>();
  for (const m of MIXES) {
    const b = el('button', 'tz-chip');
    b.type = 'button';
    const dots = el('span', 'tz-dots');
    for (const c of [m.stones[0]!, m.stones[3]!, m.stones[5]!]) {
      const d = el('i', 'tz-dot');
      d.style.background = c;
      dots.append(d);
    }
    b.append(dots, el('span', 'tz-label', m.name));
    b.addEventListener('click', () => on.mix(m), { signal });
    mixBtns.set(m.id, b);
    mixes.append(b);
  }
  const binders = el('div', 'tz-group tz-binders');
  binders.setAttribute('role', 'group');
  binders.setAttribute('aria-label', 'Binder');
  const binderBtns = new Map<string, HTMLButtonElement>();
  for (const bd of BINDERS) {
    const b = el('button', 'tz-swatch');
    b.type = 'button';
    b.title = `${bd.name} binder`;
    b.setAttribute('aria-label', `${bd.name} binder`);
    b.style.setProperty('--c', bd.hex);
    b.addEventListener('click', () => on.binder(bd), { signal });
    binderBtns.set(bd.hex, b);
    binders.append(b);
  }
  const pour = el('button', 'tz-pour', 'Pour');
  pour.type = 'button';
  pour.setAttribute('aria-label', 'Pour a new slab');
  pour.addEventListener('click', () => on.pour(), { signal });
  dock.append(mixes, binders, pour);
  root.append(plaque, dock);

  let mixName = '';
  let slab = 1;
  const paint = (): void => {
    meta.textContent = `${mixName} / slab no. ${String(slab).padStart(2, '0')}`;
  };
  return {
    setMix(mix) {
      mixName = mix.name;
      for (const [id, b] of mixBtns) b.setAttribute('aria-pressed', String(id === mix.id));
      paint();
    },
    setBinder(hex) {
      root.style.setProperty('--tz-binder', hex);
      for (const [h, b] of binderBtns) b.setAttribute('aria-pressed', String(h === hex));
    },
    setSlab(n) {
      slab = n;
      paint();
    },
    resize(width) {
      dock.classList.toggle('tz-narrow', width < 760);
      dock.classList.toggle('tz-tiny', width < 480);
    },
  };
}
