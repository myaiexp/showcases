// Life Score controls: play, step, stamps, random, clear, wrap, tempo, and a quiet status line
import type { StampName } from './life.ts';
import { TEMPO } from './data.ts';

export interface Actions {
  toggle(): void;
  step(): void;
  stamp(name: StampName): void;
  random(): void;
  clear(): void;
  wrap(): void;
  tempo(bpm: number): void;
}

export interface Controls {
  bar: HTMLElement;
  setPlaying(on: boolean): void;
  setWrap(on: boolean): void;
  /** Status text, written only when it changes. */
  status(text: string): void;
}

const STAMPS: readonly { name: StampName; label: string }[] = [
  { name: 'glider', label: 'Glider' },
  { name: 'blinker', label: 'Blinker' },
  { name: 'rpentomino', label: 'R-pentomino' },
];

/** Keys on the focused root, each the same as a button. */
export const KEYS: Readonly<Record<string, keyof Pick<Actions, 'toggle' | 'step' | 'random' | 'clear' | 'wrap'>>> = {
  ' ': 'toggle',
  s: 'step',
  r: 'random',
  c: 'clear',
  w: 'wrap',
};

export function createControls(root: HTMLElement, signal: AbortSignal, a: Actions): Controls {
  const bar = document.createElement('div');
  bar.className = 'lf-bar';
  const btn = (label: string, cls: string, title: string, fn: () => void): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `lf-btn ${cls}`;
    b.textContent = label;
    b.title = title;
    b.addEventListener('click', fn, { signal });
    return b;
  };
  const group = (cls: string, ...kids: HTMLElement[]): HTMLElement => {
    const g = document.createElement('div');
    g.className = `lf-group ${cls}`;
    g.append(...kids);
    return g;
  };

  const play = btn('Play', 'lf-play', 'Play or stop (Space)', a.toggle);
  const wrap = btn('Wrap', 'lf-toggle', 'Edges wrap around (W)', a.wrap);
  wrap.setAttribute('aria-pressed', 'true');
  const tempo = document.createElement('input');
  tempo.type = 'range';
  tempo.className = 'lf-tempo';
  tempo.min = String(TEMPO.min);
  tempo.max = String(TEMPO.max);
  tempo.value = String(TEMPO.start);
  tempo.setAttribute('aria-label', 'Tempo');
  const bpm = document.createElement('span');
  bpm.className = 'lf-bpm';
  const showBpm = () => void (bpm.textContent = `${tempo.value} bpm`);
  showBpm();
  tempo.addEventListener(
    'input',
    () => {
      showBpm();
      a.tempo(Number(tempo.value));
    },
    { signal },
  );
  const tempoBox = document.createElement('label');
  tempoBox.className = 'lf-tempobox';
  tempoBox.append(tempo, bpm);

  const status = document.createElement('p');
  status.className = 'lf-status';
  status.setAttribute('aria-live', 'off');

  bar.append(
    group('lf-main', play, btn('Step', '', 'One generation now (S)', a.step), btn('Random', '', 'A new soup (R)', a.random), btn('Clear', '', 'Empty the board (C)', a.clear)),
    group('lf-stamps', ...STAMPS.map((s) => btn(s.label, 'lf-stamp', `Drop a ${s.label}`, () => a.stamp(s.name)))),
    group('lf-tune', wrap, tempoBox),
    status,
  );
  root.append(bar);

  let text = '';
  return {
    bar,
    setPlaying(on) {
      play.textContent = on ? 'Stop' : 'Play';
      play.classList.toggle('lf-on', on);
    },
    setWrap(on) {
      wrap.setAttribute('aria-pressed', String(on));
    },
    status(t) {
      if (t === text) return;
      text = t;
      status.textContent = t;
    },
  };
}
