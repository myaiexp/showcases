// Fair Isle's layout: where the swatch, chart and panel go for a stage size
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Mode = 'card' | 'wide' | 'tall';
export interface Layout {
  mode: Mode;
  swatch: Rect;
  /** Chart doodle size (the paper frame adds its own padding). */
  chart: { w: number; h: number };
  /** The control panel's box; null in cards. */
  panel: Rect | null;
  /** Target width of one swatch stitch, px. */
  stitchW: number;
  /** Room for the panel's one-paragraph blurb. */
  blurb: boolean;
  /** Short and wide: the panel is wider and lays out like the tall mode's grid. */
  compact: boolean;
}

/** Stitches are taller than wide, so a chart of 8 columns is this much taller than wide. */
export const CHART_ASPECT = 1.2;

export function layout(w: number, h: number, preview: boolean): Layout {
  if (preview) {
    const m = w < 420 ? 12 : 16;
    const cw = w < 420 ? 74 : 92;
    return {
      mode: 'card',
      swatch: { x: m, y: m, w: w - 2 * m, h: h - 2 * m },
      chart: { w: cw, h: Math.round(cw * CHART_ASPECT) },
      panel: null,
      stitchW: Math.max(9, (w - 2 * m) / 52),
      blurb: false,
      compact: false,
    };
  }
  if (w >= 760) {
    const m = h < 520 ? 16 : 28;
    const ph = h - 2 * m;
    // Below 480px of panel the stacked panel cannot fit: the chart goes beside the chips.
    const compact = ph < 480;
    const pw = compact ? 392 : 288;
    const sw = w - pw - 3 * m;
    // Stacked: title, tools and gaps take about 290px, the blurb 64 more.
    const blurb = !compact && ph >= 640;
    const cw = compact
      ? Math.max(96, Math.min(136, Math.floor((ph - 16 - 12 - 40) / CHART_ASPECT)))
      : Math.max(100, Math.min(200, Math.floor((ph - 290 - (blurb ? 64 : 0) - 16) / CHART_ASPECT)));
    return {
      mode: 'wide',
      swatch: { x: m, y: m, w: sw, h: ph },
      chart: { w: cw, h: Math.round(cw * CHART_ASPECT) },
      panel: { x: w - pw - m, y: m, w: pw, h: ph },
      blurb,
      compact,
      stitchW: Math.min(16, Math.max(9, sw / 56)),
    };
  }
  const m = 12;
  // Under the swatch: the chart (paper padding 16) beside the chips, and one row of yarns (40px)
  // below both. The chart takes what the panel can give; the swatch gets the rest.
  const cw = Math.max(96, Math.min(136, Math.floor((0.45 * (h - 2 * m) - 12 - 16 - 12 - 40) / CHART_ASPECT)));
  const panelH = Math.round(cw * CHART_ASPECT) + 16 + 12 + 40;
  const sh = h - 2 * m - 12 - panelH;
  return {
    mode: 'tall',
    swatch: { x: m, y: m, w: w - 2 * m, h: sh },
    chart: { w: cw, h: Math.round(cw * CHART_ASPECT) },
    panel: { x: m, y: m + sh + 12, w: w - 2 * m, h: panelH },
    stitchW: Math.max(8, (w - 2 * m) / 38),
    blurb: false,
    compact: false,
  };
}
