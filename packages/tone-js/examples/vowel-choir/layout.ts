// Vowel Choir layout: three panes (chart, spectrum, mouth), side by side when wide and stacked when narrow
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Panes {
  chart: Rect;
  spec: Rect;
  mouth: Rect;
  wide: boolean;
}

export const CAPTION = 18;

/** Computed from the canvas size on every call, so no resize callback has to switch it. */
export function panes(w: number, h: number): Panes {
  const g = w < 420 ? 8 : 14;
  const wide = w >= 760 && w >= h * 1.3;
  if (wide) {
    const iw = w - g * 4;
    const ch = h - g * 2;
    const cw = iw * 0.36;
    const sw = iw * 0.42;
    return {
      wide,
      chart: { x: g, y: g, w: cw, h: ch },
      spec: { x: g * 2 + cw, y: g, w: sw, h: ch },
      mouth: { x: g * 3 + cw + sw, y: g, w: iw - cw - sw, h: ch },
    };
  }
  const iw = w - g * 2;
  const ih = h - g * 4;
  const chh = ih * 0.46;
  const sph = ih * 0.3;
  return {
    wide,
    chart: { x: g, y: g, w: iw, h: chh },
    spec: { x: g, y: g * 2 + chh, w: iw, h: sph },
    mouth: { x: g, y: g * 3 + chh + sph, w: iw, h: ih - chh - sph },
  };
}

/** The drawing area of a pane: below its caption row, and no wider than `maxAspect` x its height. */
export function content(r: Rect, maxAspect = Infinity): Rect {
  const h = Math.max(0, r.h - CAPTION - 6);
  const w = Math.min(r.w - 12, h * maxAspect);
  return { x: r.x + (r.w - w) / 2, y: r.y + CAPTION, w: Math.max(0, w), h };
}
