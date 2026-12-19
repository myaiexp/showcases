// Euclid Orbits panel: ring chips, the selected ring's steppers and mute, play, tempo and swing (DOM, no tone)
import { BPM_MAX, BPM_MIN, RINGS, SWING_MAX } from './data.ts';
import { N_MAX, N_MIN, patternText, ringPattern, type RingSpec } from './euclid.ts';
import { pendingRings, type Model } from './state.ts';

export interface PanelActions {
  select(ring: number): void;
  toggleMute(ring: number): void;
  step(what: keyof RingSpec, d: number): void;
  play(): void;
  tempo(bpm: number): void;
  swing(amount: number): void;
}

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function button(cls: string, text: string, label: string, on: () => void, signal: AbortSignal): HTMLButtonElement {
  const b = h('button', cls, text);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.addEventListener('click', on, { signal });
  return b;
}

function slider(
  label: string,
  min: number,
  max: number,
  value: number,
  fmt: (v: number) => string,
  on: (v: number) => void,
  signal: AbortSignal,
): HTMLElement {
  const row = h('label', 'eo-slide');
  const name = h('span', 'eo-lab', label);
  const input = h('input', 'eo-range');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.step = max - min > 10 ? '1' : '0.01';
  input.value = String(value);
  const out = h('output', 'eo-val', fmt(value));
  input.addEventListener(
    'input',
    () => {
      out.textContent = fmt(input.valueAsNumber);
      on(input.valueAsNumber);
    },
    { signal },
  );
  row.append(name, input, out);
  return row;
}

export function buildPanel(parent: HTMLElement, a: PanelActions, signal: AbortSignal, bpm: number) {
  let selected = 0;
  const panel = h('div', 'eo-panel');
  const chips = RINGS.map((r, i) => {
    const c = button('eo-chip', r.name, `Select the ${r.name} ring`, () => a.select(i), signal);
    c.style.setProperty('--ring', r.color);
    return c;
  });
  const chipRow = h('div', 'eo-chips');
  chipRow.append(...chips);

  const title = h('span', 'eo-title');
  const voice = h('span', 'eo-voice');
  const queued = h('span', 'eo-queued', 'next bar');
  const mute = button('eo-mute', 'Mute', 'Mute this ring', () => a.toggleMute(selected), signal);
  const head = h('div', 'eo-head');
  head.append(title, voice, queued, mute);
  const text = h('div', 'eo-pattern');

  const fields: { what: keyof RingSpec; label: string; out: HTMLOutputElement }[] = [];
  const steppers = h('div', 'eo-steppers');
  for (const [what, label] of [
    ['n', 'Steps'],
    ['k', 'Pulses'],
    ['rot', 'Rotate'],
  ] as const) {
    const box = h('div', 'eo-stepper');
    const out = h('output', 'eo-num');
    box.append(
      h('span', 'eo-lab', label),
      button('eo-btn', '\u2212', `Fewer ${label.toLowerCase()}`, () => a.step(what, -1), signal),
      out,
      button('eo-btn', '+', `More ${label.toLowerCase()}`, () => a.step(what, 1), signal),
    );
    steppers.append(box);
    fields.push({ what, label, out });
  }

  const play = button('eo-play', 'Start', 'Start or stop the rings', a.play, signal);
  const globals = h('div', 'eo-globals');
  globals.append(
    play,
    slider('Tempo', BPM_MIN, BPM_MAX, bpm, (v) => `${Math.round(v)} bpm`, a.tempo, signal),
    slider('Swing', 0, SWING_MAX, 0, (v) => `${Math.round((v / SWING_MAX) * 100)}%`, a.swing, signal),
  );
  const hint = h('p', 'eo-hint', 'Tap a ring to edit it, drag around it to rotate. Tap the hub or press Space to play.');
  panel.append(chipRow, head, text, steppers, globals, hint);
  parent.append(panel);

  return {
    paint(m: Model): void {
      selected = m.sel;
      const def = RINGS[m.sel]!;
      const d = m.desired[m.sel]!;
      chips.forEach((c, i) => {
        c.setAttribute('aria-pressed', String(i === m.sel));
        c.classList.toggle('muted', m.mute[i]!);
      });
      panel.style.setProperty('--ring', def.color);
      title.textContent = def.name;
      voice.textContent = def.voice;
      queued.hidden = !pendingRings(m).includes(m.sel);
      mute.setAttribute('aria-pressed', String(m.mute[m.sel]!));
      mute.textContent = m.mute[m.sel] ? 'Muted' : 'Mute';
      text.textContent = patternText(ringPattern(d));
      for (const f of fields) f.out.textContent = String(d[f.what]);
      steppers.querySelectorAll('button').forEach((b, i) => {
        const what = fields[Math.floor(i / 2)]!.what;
        b.disabled = (what === 'n' && (i % 2 ? d.n >= N_MAX : d.n <= N_MIN)) || (what === 'k' && (i % 2 ? d.k >= d.n : d.k <= 0));
      });
    },
    setPlaying(on: boolean): void {
      play.textContent = on ? 'Stop' : 'Start';
      play.setAttribute('aria-pressed', String(on));
    },
  };
}

export type Panel = ReturnType<typeof buildPanel>;
