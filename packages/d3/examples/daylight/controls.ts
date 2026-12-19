// The full view's panel: headline, readouts, the plots' host, play and slider controls, and the explaining sentence
import { DECK, HINT, TITLE, readout } from './data.ts';
import type { Mode, Store } from './state.ts';

export interface Panel {
  node: HTMLDivElement;
  update(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent?: HTMLElement, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  parent?.append(node);
  return node;
}

function setText(node: HTMLElement, text: string): void {
  if (node.textContent !== text) node.textContent = text;
}

function slider(parent: HTMLElement, label: string, min: number, max: number, step: number, onInput: (v: number) => void) {
  const row = el('label', 'dl-slide', parent);
  el('span', 'dl-k', row, label);
  const input = el('input', 'dl-range', row);
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.addEventListener('input', () => onInput(Number(input.value)));
  const value = el('span', 'dl-val', row);
  return { input, value };
}

/** Builds the panel once; `host` is the element the plots draw into. */
export function createPanel(parent: HTMLElement, host: HTMLElement, store: Store): Panel {
  const node = el('div', 'dl-panel', parent);
  const head = el('div', 'dl-head', node);
  el('h2', 'dl-title', head, TITLE);
  el('p', 'dl-deck', head, DECK);

  const cell = (grid: HTMLElement, label: string) => {
    const c = el('div', 'dl-cell', grid);
    el('span', 'dl-k', c, label);
    return el('b', 'dl-v', c);
  };
  const grid = el('div', 'dl-read', node);
  const vDate = cell(grid, 'Date');
  const vUtc = cell(grid, 'Time');
  const vPin = cell(grid, 'Pin');
  const vRise = cell(grid, 'Sunrise · solar');
  const vSet = cell(grid, 'Sunset · solar');
  const vLen = cell(grid, 'Daylight');
  const say = el('p', 'dl-say', node);
  node.append(host);
  el('p', 'dl-hint', node, HINT);

  const controls = el('div', 'dl-controls', node);
  const row = el('div', 'dl-row', controls);
  const seg = el('div', 'dl-seg', row);
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', 'Play mode');
  const modes: [Mode, string][] = [['year', 'Year'], ['day', 'Day']];
  const modeButtons = modes.map(([mode, label]) => {
    const b = el('button', 'dl-segbtn', seg, label);
    b.type = 'button';
    b.addEventListener('click', () => store.set({ mode }));
    return b;
  });
  const play = el('button', 'dl-play', row);
  play.type = 'button';
  play.addEventListener('click', () => store.set({ playing: !store.get().playing }));
  const dateSlide = slider(controls, 'Date', 1, 365, 1, (v) => store.set({ day: v }));
  const timeSlide = slider(controls, 'UTC', 0, 24, 0.25, (v) => store.set({ hour: Math.min(v, 23.99) }));
  dateSlide.input.setAttribute('aria-label', 'Day of the year');
  timeSlide.input.setAttribute('aria-label', 'Hour of the day, UTC');

  function update(): void {
    const s = store.get();
    const r = readout(s);
    setText(vDate, r.date);
    setText(vUtc, r.utc);
    setText(vPin, `${r.lat} ${r.lon}`);
    setText(vRise, r.sunrise);
    setText(vSet, r.sunset);
    setText(vLen, `${r.length} h`);
    setText(say, r.say);
    setText(dateSlide.value, r.date);
    setText(timeSlide.value, r.utc);
    const day = String(Math.floor(s.day));
    if (dateSlide.input.value !== day) dateSlide.input.value = day;
    if (document.activeElement !== timeSlide.input) timeSlide.input.value = String(s.hour);
    modes.forEach(([mode], i) => modeButtons[i]?.setAttribute('aria-pressed', String(s.mode === mode)));
    play.classList.toggle('on', s.playing);
    play.setAttribute('aria-pressed', String(s.playing));
    setText(play, s.playing ? 'Pause' : 'Play');
  }
  return { node, update };
}
