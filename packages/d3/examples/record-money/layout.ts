// Pure geometry: where the chart and the story go, and the plot's margins, for any box size
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Layout {
  wide: boolean;
  preview: boolean;
  chart: Box;
  story: Box | null;
  /** Margins around the plot inside the chart. */
  margin: { top: number; right: number; bottom: number; left: number };
  plot: { w: number; h: number };
  /** The brush strip under the axis: its top inside the chart, its height, and the axis labels' height. */
  strip: { top: number; h: number; axis: number };
}

/** Wide (≥ 720): chart left (62%), story right. Narrower: chart on top (55%), story beneath. */
export function computeLayout(width: number, height: number, preview: boolean): Layout {
  const wide = !preview && width >= 720;
  const chart: Box = preview
    ? { x: 0, y: 0, w: width, h: height }
    : wide
      ? { x: 0, y: 0, w: Math.round(width * 0.62), h: height }
      : { x: 0, y: 0, w: width, h: Math.round(height * 0.55) };
  const story: Box | null = preview
    ? null
    : wide
      ? { x: chart.w, y: 0, w: width - chart.w, h: height }
      : { x: 0, y: chart.h, w: width, h: height - chart.h };
  const compact = chart.w < 460 || chart.h < 300;
  const margin = {
    top: preview ? 50 : wide ? 54 : 40,
    right: wide ? 22 : 14,
    bottom: 22,
    left: compact ? 40 : 46,
  };
  const strip = { top: 0, h: preview ? 16 : wide ? 40 : 28, axis: 14 };
  const gap = 8;
  const pad = 10;
  const plot = {
    w: Math.max(40, chart.w - margin.left - margin.right),
    h: Math.max(40, chart.h - margin.top - margin.bottom - gap - strip.h - strip.axis - pad),
  };
  strip.top = margin.top + plot.h + margin.bottom + gap;
  return { wide, preview, chart, story, margin, plot, strip };
}
