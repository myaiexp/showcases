// The deck's controls (side, tracks, play, density, tracking) and pointer scratching
import { SIDES } from './data.ts';

export type Bar = {
  bar: HTMLElement;
  setSide(side: number): void;
  setTrack(i: number): void;
  setPaused(p: boolean): void;
};
export type Handlers = {
  onFlip(): void;
  onTrack(i: number): void;
  onPlay(): void;
  onDensity(v: number): void;
  onTracking(v: number): void;
};
export const DENSITY = { min: 0, max: 4, value: 1 };
export const TRACKING = { min: -0.5, max: 3, step: 0.25, value: 0.5 };

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function slider(label: string, o: { min: number; max: number; step?: number; value: number }, onInput: (v: number) => void): HTMLElement {
  const wrap = el('label', 'gv-slider');
  wrap.append(el('span', 'gv-cap', label));
  const input = el('input', '');
  input.type = 'range';
  input.min = String(o.min);
  input.max = String(o.max);
  input.step = String(o.step ?? 1);
  input.value = String(o.value);
  input.addEventListener('input', () => onInput(Number(input.value)));
  wrap.append(input);
  return wrap;
}

/** The control bar: flip, A1 A2 A3 buttons, play/pause, and the two sliders that press the record again. */
export function buildBar(root: HTMLElement, h: Handlers): Bar {
  const bar = el('div', 'gv-bar');
  const row = el('div', 'gv-row');
  const flip = el('button', 'gv-flip');
  flip.type = 'button';
  flip.addEventListener('click', h.onFlip);
  const tracks = el('div', 'gv-tracks');
  tracks.setAttribute('role', 'group');
  tracks.ariaLabel = 'Tracks';
  const play = el('button', 'gv-play', 'Pause');
  play.type = 'button';
  play.addEventListener('click', h.onPlay);
  row.append(flip, tracks, play);
  const sliders = el('div', 'gv-row');
  sliders.append(slider('GROOVE', DENSITY, h.onDensity), slider('TRACKING', TRACKING, h.onTracking));
  bar.append(row, sliders);
  root.append(bar);
  let buttons: HTMLButtonElement[] = [];
  return {
    bar,
    setSide(side) {
      flip.textContent = `Flip to ${SIDES[1 - side]!.name}`;
      tracks.replaceChildren();
      buttons = SIDES[side]!.tracks.map((t, i) => {
        const b = el('button', 'gv-track', t.id);
        b.type = 'button';
        b.title = t.title;
        b.addEventListener('click', () => h.onTrack(i));
        tracks.append(b);
        return b;
      });
    },
    setTrack(i) {
      buttons.forEach((b, k) => b.classList.toggle('on', k === i));
    },
    setPaused(p) {
      play.textContent = p ? 'Play' : 'Pause';
    },
  };
}

export type Scratch = {
  /** Record centre and radius in canvas CSS pixels. */
  disc(): { x: number; y: number; r: number };
  onGrab(): void;
  /** The record turned by `delta` radians under the pointer. */
  onTurn(delta: number): void;
  onRelease(): void;
};

/** Dragging the record: the angle follows the pointer around the centre. Returns its cleanup. */
export function attachScratch(canvas: HTMLCanvasElement, api: Scratch): () => void {
  let id = -1;
  let last = 0;
  const angle = (e: PointerEvent): number => {
    const b = canvas.getBoundingClientRect();
    const d = api.disc();
    return Math.atan2(e.clientY - b.top - d.y, e.clientX - b.left - d.x);
  };
  const down = (e: PointerEvent): void => {
    if (id >= 0) return;
    const b = canvas.getBoundingClientRect();
    const d = api.disc();
    if (Math.hypot(e.clientX - b.left - d.x, e.clientY - b.top - d.y) > d.r) return;
    id = e.pointerId;
    canvas.setPointerCapture(id);
    last = angle(e);
    canvas.classList.add('grab');
    api.onGrab();
  };
  const move = (e: PointerEvent): void => {
    if (e.pointerId !== id) return;
    const a = angle(e);
    let d = a - last;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    last = a;
    api.onTurn(d);
  };
  const up = (e: PointerEvent): void => {
    if (e.pointerId !== id) return;
    id = -1;
    canvas.classList.remove('grab');
    api.onRelease();
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  return () => {
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
  };
}
