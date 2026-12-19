// Overlay controls: season chips, a wind slider and a new-tree button (full view only)
import { LABEL, SEASONS, type Season } from './seasons.ts';

export interface Controls {
  bar: HTMLElement;
  setSeason(season: Season): void;
}

export interface Actions {
  season(s: Season): void;
  regrow(): void;
  wind(strength: number): void;
}

export function createControls(root: HTMLElement, season: Season, wind: number, on: Actions, signal: AbortSignal): Controls {
  const bar = document.createElement('div');
  bar.className = 'fs-bar';
  const chips = new Map<Season, HTMLButtonElement>();
  const row = document.createElement('div');
  row.className = 'fs-seasons';
  for (const s of SEASONS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fs-chip';
    b.textContent = LABEL[s].name;
    b.addEventListener('click', () => on.season(s), { signal });
    chips.set(s, b);
    row.append(b);
  }
  const regrow = document.createElement('button');
  regrow.type = 'button';
  regrow.className = 'fs-chip fs-new';
  regrow.textContent = 'New tree';
  regrow.addEventListener('click', () => on.regrow(), { signal });

  const label = document.createElement('label');
  label.className = 'fs-wind';
  const text = document.createElement('span');
  text.textContent = 'Wind';
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '3.2';
  slider.step = '0.1';
  slider.value = String(wind);
  slider.setAttribute('aria-label', 'Wind strength');
  slider.addEventListener('input', () => on.wind(Number(slider.value)), { signal });
  label.append(text, slider);

  bar.append(row, label, regrow);
  root.append(bar);
  const mark = (s: Season): void => {
    for (const [k, b] of chips) b.setAttribute('aria-pressed', String(k === s));
  };
  mark(season);
  return { bar, setSeason: mark };
}
