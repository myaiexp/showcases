// The stacked step-area chart of the four states by day, with the herd threshold
import * as d3 from 'd3';
import { COLORS } from './data.ts';
import { type Counts, herdThreshold } from './sir.ts';

export interface ChartView {
  resize(width: number, height: number): void;
  /** Redraws from the history (day 0 first); `animate` slides the threshold line. */
  draw(history: Counts[], r0: number, animate?: boolean): void;
}

interface Row {
  day: number;
  [key: string]: number;
}

/** Bottom to top: vaccinated, recovered, infectious, susceptible (indices into Counts). */
const ORDER = [3, 2, 1, 0];
const KEYS = ORDER.map(String);
const OPACITY = [0.4, 0.95, 0.95, 0.9]; // by state: susceptible recedes

/** Sets attributes, sliding to them when `animate` (a newer slide replaces an older one). */
function put<E extends SVGElement>(sel: d3.Selection<E, unknown, null, undefined>, animate: boolean, attrs: Record<string, number>): void {
  const target = animate ? sel.transition().duration(260) : sel.interrupt();
  for (const [k, v] of Object.entries(attrs)) target.attr(k, v);
}

export function createChart(parent: HTMLElement): ChartView {
  const svg = d3.select(parent).append('svg').attr('class', 'ob-chart-svg');
  const gx = svg.append('g').attr('class', 'ob-axis');
  const gy = svg.append('g').attr('class', 'ob-axis');
  const plot = svg.append('g');
  const areas = plot.append('g');
  const line = plot.append('line').attr('class', 'ob-thr');
  const label = plot.append('text').attr('class', 'ob-thr-label').attr('text-anchor', 'end');
  const axisTitle = svg.append('text').attr('class', 'ob-axis-title').text('days');
  const m = { t: 8, r: 10, b: 24, l: 36 };
  const x = d3.scaleLinear();
  const y = d3.scaleLinear().domain([0, 1]);
  const stack = d3.stack<Row>().keys(KEYS);
  const area = d3
    .area<d3.SeriesPoint<Row>>()
    .x((d) => x(d.data.day))
    .y0((d) => y(d[0]))
    .y1((d) => y(d[1]))
    .curve(d3.curveStepAfter);
  let w = 0;
  let h = 0;
  let last: { history: Counts[]; r0: number } = { history: [], r0: 3 };

  function draw(history: Counts[], r0: number, animate = false): void {
    last = { history, r0 };
    if (w < 40 || h < 40 || !history.length) return;
    const total = d3.sum(history[0]!);
    const rows: Row[] = history.map((c, day) => ({ day, ...Object.fromEntries(ORDER.map((k) => [String(k), (c[k] ?? 0) / total])) }));
    const tail = rows[rows.length - 1]!;
    rows.push({ ...tail, day: tail.day + 1 });
    x.domain([0, Math.max(20, tail.day + 1)]).range([m.l, w - m.r]);
    y.range([h - m.b, m.t]);
    gx.attr('transform', `translate(0,${h - m.b})`).call(
      d3.axisBottom(x).ticks(Math.max(3, Math.floor((w - m.l - m.r) / 60))).tickSizeOuter(0).tickFormat((d) => String(d)),
    );
    gy.attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).tickValues([0, 0.5, 1]).tickSizeOuter(0).tickFormat(d3.format('.0%')));
    axisTitle.attr('x', w - m.r).attr('y', h - 2);
    areas
      .selectAll('path')
      .data(stack(rows), (d) => (d as d3.Series<Row, string>).key)
      .join('path')
      .attr('fill', (s) => COLORS[Number(s.key)] ?? '#888')
      .attr('fill-opacity', (s) => OPACITY[Number(s.key)] ?? 1)
      .attr('d', area);

    const thr = herdThreshold(r0);
    const ty = y(thr);
    put(line, animate, { x1: m.l, x2: w - m.r, y1: ty, y2: ty, opacity: thr > 0 ? 1 : 0 });
    put(label, animate, { x: w - m.r - 4, y: Math.max(m.t + 10, ty - 5) });
    label.text(thr > 0 ? `herd threshold ${d3.format('.0%')(thr)}` : 'R\u2080 \u2264 1: no threshold');
  }

  return {
    resize(width, height) {
      w = Math.round(width);
      h = Math.round(height);
      svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h]);
      draw(last.history, last.r0);
    },
    draw,
  };
}
