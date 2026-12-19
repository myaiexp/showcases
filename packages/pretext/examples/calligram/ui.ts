// The shape bar (icons drawn from the outlines) and pointer dragging of the handles
import { ORDER, SHAPES, type ShapeName } from './shapes.ts';
import type { Pt } from './pour.ts';

const NS = 'http://www.w3.org/2000/svg';
const LABEL: Record<ShapeName, string> = {
  heart: 'Heart', teardrop: 'Raindrop', bottle: 'Bottle', crescent: 'Crescent', keyhole: 'Keyhole', wave: 'Wave',
};

export type Bar = { setActive(name: ShapeName): void };

/** A slim bar of one icon button per shape, plus Reset. Each icon is the shape's own outline. */
export function buildBar(root: HTMLElement, onShape: (n: ShapeName) => void, onReset: () => void): Bar {
  const bar = document.createElement('div');
  bar.className = 'cg-bar';
  const buttons = new Map<ShapeName, HTMLButtonElement>();
  for (const name of ORDER) {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = b.ariaLabel = LABEL[name];
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', SHAPES[name].map(([x, y], i) => `${i ? 'L' : 'M'}${(2 + x * 20).toFixed(1)} ${(2 + y * 20).toFixed(1)}`).join('') + 'Z');
    svg.append(path);
    b.append(svg);
    b.addEventListener('click', () => onShape(name));
    buttons.set(name, b);
    bar.append(b);
  }
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'cg-reset';
  reset.textContent = 'Reset';
  reset.addEventListener('click', onReset);
  bar.append(reset);
  root.append(bar);
  return {
    setActive(name) {
      buttons.forEach((b, n) => b.classList.toggle('on', n === name));
    },
  };
}

export type DragApi = {
  /** Handle positions in canvas pixels, or null while none can be grabbed. */
  handles(): Pt[] | null;
  onHover(i: number): void;
  onMove(i: number, x: number, y: number): void;
  onEnd(i: number): void;
};

/** Pixels from a pointer to the handle it can grab: sized for a finger. */
export const HIT = 22;

/** Pointer capture drag of the nearest handle within HIT; mouse hover highlights the one in reach. */
export function attachDrag(canvas: HTMLCanvasElement, api: DragApi): () => void {
  let grabbed = -1;
  const local = (e: PointerEvent): Pt => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const nearest = (x: number, y: number): number => {
    let best = -1;
    let bd = HIT;
    api.handles()?.forEach(([hx, hy], i) => {
      const d = Math.hypot(hx - x, hy - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  };
  const down = (e: PointerEvent): void => {
    const [x, y] = local(e);
    const i = nearest(x, y);
    if (i < 0) return;
    grabbed = i;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    api.onHover(i);
    api.onMove(i, x, y);
  };
  const move = (e: PointerEvent): void => {
    const [x, y] = local(e);
    if (grabbed >= 0) api.onMove(grabbed, x, y);
    else {
      const i = nearest(x, y);
      canvas.style.cursor = i >= 0 ? 'grab' : '';
      api.onHover(i);
    }
  };
  const up = (): void => {
    if (grabbed < 0) return;
    const i = grabbed;
    grabbed = -1;
    canvas.style.cursor = '';
    api.onEnd(i);
  };
  const leave = (): void => {
    if (grabbed < 0) api.onHover(-1);
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', leave);
  return () => {
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
    canvas.removeEventListener('pointerleave', leave);
  };
}
