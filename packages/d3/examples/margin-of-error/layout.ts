// One layout function: side by side when wide, stacked when narrow
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A text's left baseline point and font size. */
export interface TextAt {
  x: number;
  y: number;
  size: number;
}

export interface Layout {
  mode: 'wide' | 'stacked';
  width: number;
  /** The content height: more than the box's when a narrow, short box has to scroll. */
  height: number;
  title: TextAt;
  legend: TextAt;
  big: TextAt;
  label: TextAt;
  city: Rect;
  hist: Rect;
  strip: Rect;
  panel: Rect | null;
}

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/**
 * `measure(w)` is the controls panel's height at width `w` (0 in a card). Wide (480 in a card,
 * 720 in a full view): the city and its readout on the left, the charts over the controls on the
 * right. Narrower: the city beside its readout, then the charts, then the controls; the charts
 * keep a minimum height and the whole thing scrolls when the box is too short for that.
 */
export function computeLayout(W: number, H: number, preview: boolean, measure: (w: number) => number): Layout {
  return W >= (preview ? 480 : 720) ? wide(W, H, preview, measure) : stacked(W, H, preview, measure);
}

function wide(W: number, H: number, preview: boolean, measure: (w: number) => number): Layout {
  const pad = preview ? 14 : 18;
  const left = Math.round(clamp(W * 0.38, preview ? 200 : 250, 470));
  const innerW = left - pad * 1.75;
  const fs = clamp(Math.round(innerW / 14.5), 14, 24);
  const bigSize = preview ? 24 : 30;
  const titleY = pad + fs;
  const legendY = titleY + 22;
  const cityY = legendY + 12;
  const s = Math.max(60, Math.min(innerW, H - cityY - (bigSize + 26) - pad - 4));
  const bigY = cityY + s + 10 + bigSize;

  const rx = left;
  const rw = W - left - pad;
  const ph = preview ? 0 : measure(rw);
  const top = pad;
  const bottom = ph ? H - pad - ph - 12 : H - pad;
  const ch = Math.max(preview ? 150 : 220, bottom - top);
  const histH = Math.round((ch - 12) * 0.52);
  const panel = ph ? { x: rx, y: top + ch + 12, w: rw, h: ph } : null;
  return {
    mode: 'wide',
    width: W,
    height: Math.max(H, panel ? panel.y + ph + pad : top + ch + pad),
    title: { x: pad, y: titleY, size: fs },
    legend: { x: pad, y: legendY, size: 12 },
    big: { x: pad, y: bigY, size: bigSize },
    label: { x: pad, y: bigY + 17, size: 12 },
    city: { x: pad, y: cityY, w: s, h: s },
    hist: { x: rx, y: top, w: rw, h: histH },
    strip: { x: rx, y: top + histH + 12, w: rw, h: ch - 12 - histH },
    panel,
  };
}

function stacked(W: number, H: number, preview: boolean, measure: (w: number) => number): Layout {
  const pad = preview ? 10 : W < 400 ? 12 : 16;
  const s = preview ? 84 : clamp(Math.round(H * 0.17), 84, Math.min(130, Math.round(W * 0.32)));
  const rx = pad + s + 14;
  const rw = W - rx - pad;
  const fs = clamp(Math.round(rw / 14.5), 14, 22);
  const bigSize = preview ? 22 : 28;
  const titleY = pad + fs;
  const bigY = titleY + 10 + bigSize;
  const labelY = bigY + 16;
  const legendY = labelY + 17;
  const rowH = Math.max(s, legendY - pad + 4);

  const top = pad + rowH + 10;
  const cw = W - 2 * pad;
  const ph = preview ? 0 : measure(cw);
  const bottom = H - pad - (ph ? ph + 10 : 0);
  const ch = Math.max(preview ? 150 : 230, bottom - top);
  const histH = Math.round((ch - 10) * 0.56);
  const panel = ph ? { x: pad, y: top + ch + 10, w: cw, h: ph } : null;
  return {
    mode: 'stacked',
    width: W,
    height: Math.max(H, panel ? panel.y + ph + pad : top + ch + pad),
    title: { x: rx, y: titleY, size: fs },
    legend: { x: rx, y: legendY, size: 12 },
    big: { x: rx, y: bigY, size: bigSize },
    label: { x: rx, y: labelY, size: 12 },
    city: { x: pad, y: pad, w: s, h: s },
    hist: { x: pad, y: top, w: cw, h: histH },
    strip: { x: pad, y: top + histH + 10, w: cw, h: ch - 10 - histH },
    panel,
  };
}
