// Swell's typographic band and, in the full view, its plate and ink chips
import { INKS, PLATES, PLATE_NAME, bandHeight, type Ink, type Plate } from './poster.ts';

export interface Band {
  setPlate(plate: Plate): void;
  setInk(ink: Ink): void;
  setMeta(text: string): void;
  /** Sets the band's height for the stage width. */
  resize(width: number): void;
}

export interface BandHandlers {
  plate(p: Plate): void;
  ink(i: Ink): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export function createBand(root: HTMLElement, preview: boolean, on: BandHandlers, signal: AbortSignal): Band {
  const band = el('div', 'sw-band');
  const type = el('div', 'sw-type');
  const title = el('h2', 'sw-title', 'Swell');
  const lines = el('div', 'sw-lines');
  const series = el('p', 'sw-series', 'Kinetic field series / no. 7');
  const meta = el('p', 'sw-meta');
  const date = el('p', 'sw-date', 'Struck 19.XII.2026');
  lines.append(series, meta, date);
  type.append(title, lines);
  band.append(type);

  const plateBtns = new Map<Plate, HTMLButtonElement>();
  const inkBtns = new Map<string, HTMLButtonElement>();
  if (!preview) {
    const controls = el('div', 'sw-controls');
    const plates = el('div', 'sw-group');
    plates.setAttribute('role', 'group');
    plates.setAttribute('aria-label', 'Plate');
    for (const p of PLATES) {
      const b = el('button', 'sw-chip', PLATE_NAME[p]);
      b.type = 'button';
      b.addEventListener('click', () => on.plate(p), { signal });
      plateBtns.set(p, b);
      plates.append(b);
    }
    const inks = el('div', 'sw-group');
    inks.setAttribute('role', 'group');
    inks.setAttribute('aria-label', 'Ink');
    for (const ink of INKS) {
      const b = el('button', 'sw-ink');
      b.type = 'button';
      b.title = ink.name;
      b.setAttribute('aria-label', `${ink.name} ink`);
      b.style.setProperty('--c', ink.hex);
      b.addEventListener('click', () => on.ink(ink), { signal });
      inkBtns.set(ink.id, b);
      inks.append(b);
    }
    controls.append(plates, inks);
    band.append(controls);
  }
  root.append(band);

  return {
    setPlate(plate) {
      for (const [p, b] of plateBtns) b.setAttribute('aria-pressed', String(p === plate));
    },
    setInk(ink) {
      root.style.setProperty('--sw-ink', ink.hex);
      for (const [id, b] of inkBtns) b.setAttribute('aria-pressed', String(id === ink.id));
    },
    setMeta(text) {
      meta.textContent = text;
    },
    resize(width) {
      band.style.height = `${bandHeight(width, preview)}px`;
      band.classList.toggle('sw-narrow', width < 760);
      band.classList.toggle('sw-tiny', width < 480);
    },
  };
}
