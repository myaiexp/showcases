// Bounce Garden controls: the transport bar and the hint, built once as DOM
import { BPM_RANGE, DEFAULT_BPM, SCALES } from './data.ts';

export interface BarHandlers {
  onPlay(): void;
  onTempo(bpm: number): void;
  onScale(i: number): void;
  onGarden(): void;
  onClear(): void;
}

export interface Bar {
  el: HTMLElement;
  setPlaying(on: boolean): void;
  setScale(i: number): void;
  setBpm(bpm: number): void;
}

const button = (cls: string, text: string, title: string): HTMLButtonElement => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `bg-btn ${cls}`;
  b.textContent = text;
  b.title = title;
  return b;
};

export function buildBar(h: BarHandlers, signal: AbortSignal): Bar {
  const el = document.createElement('div');
  el.className = 'bg-bar';
  const play = button('bg-play', 'Play', 'Start or stop the droppers (Space)');
  play.setAttribute('aria-pressed', 'false');
  const tempo = document.createElement('label');
  tempo.className = 'bg-tempo';
  const range = document.createElement('input');
  range.type = 'range';
  range.min = String(BPM_RANGE[0]);
  range.max = String(BPM_RANGE[1]);
  range.value = String(DEFAULT_BPM);
  range.setAttribute('aria-label', 'Tempo');
  const readout = document.createElement('span');
  readout.className = 'bg-bpm';
  tempo.append(range, readout);
  const scales = document.createElement('div');
  scales.className = 'bg-scales';
  scales.setAttribute('role', 'group');
  scales.setAttribute('aria-label', 'Scale');
  const chips = SCALES.map((s, i) => {
    const c = button('bg-chip', s.name, `${s.name} scale (${i + 1})`);
    c.addEventListener('click', () => h.onScale(i), { signal });
    scales.append(c);
    return c;
  });
  const garden = button('bg-garden', 'Garden', 'Plant the preset cascade (G)');
  const clear = button('bg-clear', 'Clear', 'Remove every ledge (C)');
  el.append(play, tempo, scales, garden, clear);

  const bpm = (v: number): void => {
    readout.textContent = `${v} bpm`;
    range.value = String(v);
  };
  bpm(DEFAULT_BPM);
  play.addEventListener('click', () => h.onPlay(), { signal });
  range.addEventListener('input', () => {
    bpm(Number(range.value));
    h.onTempo(Number(range.value));
  }, { signal });
  garden.addEventListener('click', () => h.onGarden(), { signal });
  clear.addEventListener('click', () => h.onClear(), { signal });

  const setScale = (i: number): void => chips.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
  setScale(0);
  return {
    el,
    setPlaying(on) {
      play.setAttribute('aria-pressed', String(on));
      play.textContent = on ? 'Pause' : 'Play';
    },
    setScale,
    setBpm: bpm,
  };
}
