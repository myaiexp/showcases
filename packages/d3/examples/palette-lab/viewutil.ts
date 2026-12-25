// Palette Lab: a pixel-ratio-aware canvas that fills a panel body
import { fitCanvas } from '../../shared/canvas.ts';

export interface Surface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  resize(w: number, h: number): void;
}

export function surface(host: HTMLElement): Surface {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d canvas context');
  host.append(canvas);
  const s: Surface = {
    canvas,
    ctx,
    w: 0,
    h: 0,
    resize(w, h) {
      fitCanvas(canvas, w, h);
      s.w = w;
      s.h = h;
    },
  };
  return s;
}

/** What every panel view offers the layout code. */
export interface Sized {
  resize(w: number, h: number): void;
}
