// Overlay controls for the full view: raise/dig, sea level, new terrain, and their keys
import type { Stage } from '../../shared/stage.ts';
import { SEA_MAX, SEA_MIN } from './atlas.ts';
import type { Rect } from './layout.ts';

export interface UiHandlers {
  onDir(dir: 1 | -1): void;
  onSea(v: number): void;
  onNew(): void;
  /** The reader used a control or key: stop the opening script. */
  onTouch(): void;
}

export interface Ui {
  place(r: Rect): void;
  setSea(v: number): void;
  setDir(dir: 1 | -1): void;
}

function button(cls: string, text: string, label: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = text;
  b.setAttribute('aria-label', label);
  return b;
}

export function createUi(stage: Stage, start: { sea: number }, h: UiHandlers): Ui {
  const signal = stage.signal;
  const bar = document.createElement('div');
  bar.className = 'ca-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Map tools');

  const seg = document.createElement('div');
  seg.className = 'ca-seg';
  const raise = button('ca-btn', 'Raise', 'Raise ground under the brush');
  const dig = button('ca-btn', 'Dig', 'Lower ground under the brush (D)');
  dig.setAttribute('aria-keyshortcuts', 'D');
  seg.append(raise, dig);

  const sea = document.createElement('label');
  sea.className = 'ca-sea';
  const name = document.createElement('span');
  name.textContent = 'Sea level';
  const range = document.createElement('input');
  range.type = 'range';
  range.min = String(SEA_MIN);
  range.max = String(SEA_MAX);
  range.step = '0.005';
  range.setAttribute('aria-label', 'Sea level');
  range.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown');
  const out = document.createElement('output');
  sea.append(name, range, out);

  const fresh = button('ca-btn ca-new', 'New terrain', 'Raise a new landscape (N)');
  fresh.setAttribute('aria-keyshortcuts', 'N');
  bar.append(seg, sea, fresh);
  stage.root.append(bar);
  stage.onDispose(() => bar.remove());

  let dir: 1 | -1 = 1;
  const showSea = (v: number): void => {
    // the readout is the sea's height above the seabed datum, in metres
    const text = `${Math.round(v * 1000)} m`;
    if (out.textContent !== text) out.textContent = text;
    if (Number(range.value) !== v) range.value = String(v);
  };
  const showDir = (d: 1 | -1): void => {
    dir = d;
    raise.setAttribute('aria-pressed', String(d === 1));
    dig.setAttribute('aria-pressed', String(d === -1));
  };
  showSea(start.sea);
  showDir(1);

  const on = (el: Element, type: string, fn: (e: Event) => void): void => el.addEventListener(type, fn, { signal });
  on(raise, 'click', () => (h.onTouch(), h.onDir(1), showDir(1)));
  on(dig, 'click', () => (h.onTouch(), h.onDir(-1), showDir(-1)));
  on(fresh, 'click', () => (h.onTouch(), h.onNew()));
  on(range, 'input', () => {
    h.onTouch();
    h.onSea(Number(range.value));
    showSea(Number(range.value));
  });

  // keys belong to the piece: only the focused stage root hears them
  on(stage.root, 'keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if ((e as KeyboardEvent).ctrlKey || (e as KeyboardEvent).metaKey || (e as KeyboardEvent).altKey) return;
    if (k === 'd' || k === 'D') {
      h.onTouch();
      h.onDir(dir === 1 ? -1 : 1);
      showDir(dir === 1 ? -1 : 1);
    } else if (k === 'n' || k === 'N') {
      h.onTouch();
      h.onNew();
    } else if ((k === 'ArrowUp' || k === 'ArrowDown') && e.target === stage.root) {
      e.preventDefault();
      h.onTouch();
      const v = Math.min(SEA_MAX, Math.max(SEA_MIN, Number(range.value) + (k === 'ArrowUp' ? 0.01 : -0.01)));
      h.onSea(v);
      showSea(v);
    }
  });

  return {
    place(r) {
      Object.assign(bar.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
      bar.classList.toggle('ca-stack', r.w < 560);
    },
    setSea: showSea,
    setDir: showDir,
  };
}
