// Palette Lab: a pixel-ratio-aware canvas that fills a panel body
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
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
