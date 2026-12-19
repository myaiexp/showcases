// A canvas that fills its host at a capped device-pixel ratio and follows its size
export interface Fit {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels; the context is scaled so drawing uses these units. */
  readonly w: number;
  readonly h: number;
  readonly dpr: number;
  /** Called after each size change (not for the initial size). */
  onResize(fn: () => void): void;
  dispose(): void;
}

/** Appends an absolutely positioned canvas to `host`, which must be positioned (relative). */
export function fitCanvas(host: HTMLElement, o: { maxDpr?: number } = {}): Fit {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  host.append(canvas);
  const ctx = canvas.getContext('2d')!;
  const listeners: (() => void)[] = [];
  let w = 0;
  let h = 0;
  let dpr = 1;

  const measure = (): boolean => {
    const cw = host.clientWidth;
    const ch = host.clientHeight;
    const d = Math.min(window.devicePixelRatio || 1, o.maxDpr ?? 2);
    if (cw === 0 || ch === 0 || (cw === w && ch === h && d === dpr)) return false;
    w = cw;
    h = ch;
    dpr = d;
    canvas.width = Math.round(cw * d);
    canvas.height = Math.round(ch * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return true;
  };
  measure();
  const ro = new ResizeObserver(() => {
    if (measure()) for (const fn of listeners) fn();
  });
  ro.observe(host);

  return {
    canvas,
    ctx,
    get w() {
      return w;
    },
    get h() {
      return h;
    },
    get dpr() {
      return dpr;
    },
    onResize: (fn) => void listeners.push(fn),
    dispose() {
      ro.disconnect();
      listeners.length = 0;
      canvas.remove();
    },
  };
}
