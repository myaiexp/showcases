// Fair Isle's doodle code: swatch and chart as V stitches, bits looked up per cell
import { bandYarn, CHART, chartRows, layoutBands, rowMask, tileOffset, type Band, type Chart } from './chart.ts';

export interface Yarning {
  chart: Chart;
  /** Colourway: which yarn pair the chart band takes; the bands outside it step along. */
  cw: number;
  /** Swap ground and motif yarns. */
  swap: boolean;
}

/**
 * Every cell is a knitted V: two leaning, tapering legs (one `@shape` with `mirror: x`), a
 * twisted-ply texture in two gradient layers, and a shade across each leg. The colour is a
 * plain `background-color`, so a re-render (same grid, new colours) transitions per stitch.
 */
function stitch(cellW: number, wave: number): string {
  const ply = Math.max(2.4, cellW * 0.26).toFixed(1);
  const left = `repeating-linear-gradient(112deg, rgba(0,0,0,.2) 0 1px, rgba(255,255,255,.07) 1px ${ply}px)`;
  const right = `repeating-linear-gradient(68deg, rgba(0,0,0,.2) 0 1px, rgba(255,255,255,.07) 1px ${ply}px)`;
  const shade = 'linear-gradient(90deg, rgba(0,0,0,.4), rgba(255,255,255,.1) 48%, rgba(0,0,0,.3))';
  return `
    transition: background-color .6s ease-out;
    transition-delay: @x(*${wave}ms);
    clip-path: @shape(
      points: 36;
      x: .56 * sin(t) * (1 + .34 * cos(t));
      y: cos(t);
      scale: .99;
      rotate: 15;
      move: -.46 0;
      mirror: x;
    );
    background-image: ${left}, ${right}, ${shade}, ${shade};
    background-size: 50% 100%;
    background-position: 0 0, 100% 0, 0 0, 100% 0;
    background-repeat: no-repeat;
    rotate: @r(-1.6deg, 1.6deg);
    opacity: @r(.9, 1);
  `;
}

/** The rule for one band: a plain colour, or a bit lookup keyed on (@x - 1) and (@y - from). */
function bandRule(b: Band, cols: number, chart: Chart, cw: number, swap: boolean): string {
  const { bg, fg } = bandYarn(b.depth, cw, swap);
  const cond = b.from === b.to ? `y = ${b.from}` : `y >= ${b.from} && y <= ${b.to}`;
  if (b.kind === 'gap') return `@match(${cond}) { background-color: ${bg}; }`;
  if (b.kind === 'rib') {
    return `@match(${cond}) { background-color: ${bg}; }\n@match(${cond} && x % 2 = 0) { opacity: .78; }`;
  }
  const rows = b.chart ? chartRows(chart) : b.tile!.rows;
  const w = b.tile!.w;
  const pick = rows.map((r, i) => `(y - ${b.from}) % ${rows.length} = ${i}, ${rowMask(r)}`).join(', ');
  const off = b.chart ? 0 : tileOffset(w, cols);
  return `@match(${cond}) {
    --bits: @match(${pick}, 0);
    background-color: @match(((bits >> ((x - 1 + ${off}) % ${w})) & 1) = 1, ${fg}, ${bg});
  }`;
}

/** The whole swatch: ribbing, peeries, and the chart repeated across its band. */
export function swatchCode(cols: number, rows: number, cellW: number, y: Yarning): string {
  const bands = layoutBands(rows);
  const rules = bands.map((b) => bandRule(b, cols, y.chart, y.cw, y.swap)).join('\n');
  return `
    @grid: ${cols}x${rows} / 100%;
    ${stitch(cellW, 4)}
    scale: 1.06 1.26;
    ${rules}
  `;
}

/** The chart: the same stitches, 8 x 8, in the chart band's yarns. */
export function chartCode(cellW: number, y: Yarning): string {
  const { bg, fg } = bandYarn(0, y.cw, y.swap);
  const pick = chartRows(y.chart)
    .map((r, i) => `y = ${i + 1}, ${rowMask(r)}`)
    .join(', ');
  return `
    @grid: ${CHART} / 100% _1px;
    ${stitch(cellW, 14)}
    scale: 1.08 1.14;
    cursor: pointer;
    --bits: @match(${pick}, 0);
    background-color: @match(((bits >> (x - 1)) & 1) = 1, ${fg}, ${bg});
  `;
}
