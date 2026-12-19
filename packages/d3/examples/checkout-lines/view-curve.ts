// How the typical mean wait grows with busyness, for both shops, with today's busyness and result marked
import * as d3 from 'd3';
import { CURVE_SEEDS, LINES, RHOS, SNAKE, fmtMin } from './data.ts';
import { waitCurve } from './queue.ts';
import { HORIZON } from './run.ts';

export interface CurveChart {
  resize(w: number, h: number): void;
  /**
   * Draws the curves for `tills` (computed once per setting, a few points at a time) and marks `rho`
   * with the typical wait there; `today` is this afternoon's own mean wait, one sample, drawn as a ring.
   */
  update(tills: number, rho: number, today: { snake: number; lines: number }): void;
}

type Point = { rho: number; snake: number; lines: number };

const M = { l: 28, r: 12, t: 20, b: 20 };
const CHUNK = 3;

export function createCurveChart(host: HTMLElement, after: (ms: number, fn: () => unknown) => unknown): CurveChart {
  const svg = d3.select(host).append('svg').attr('class', 'cl-chart-svg').attr('role', 'img').attr('aria-label', 'Typical mean wait against how busy the shop is, for the snake queue and for a line per till, with this afternoon marked');
  svg.append('text').attr('class', 'cl-chart-title').attr('x', M.l).attr('y', 11).text('Typical wait as the shop fills');
  const gx = svg.append('g').attr('class', 'cl-axis');
  const gy = svg.append('g').attr('class', 'cl-axis');
  const paths = [SNAKE, LINES].map((s) => svg.append('path').attr('class', 'cl-line').attr('stroke', s.color));
  const marker = svg.append('line').attr('class', 'cl-marker');
  const dots = [SNAKE, LINES].map((s) => svg.append('circle').attr('class', 'cl-head').attr('r', 3.5).attr('fill', s.color));
  const notes = [SNAKE, LINES].map((s) => svg.append('text').attr('class', 'cl-note').attr('fill', s.color));
  const rings = [SNAKE, LINES].map((s) => svg.append('circle').attr('class', 'cl-head').attr('r', 5).attr('fill', 'none').attr('stroke', s.color).attr('stroke-width', 1.8));
  const mark = svg.append('text').attr('class', 'cl-chart-title cl-mark');
  const legend = svg.append('text').attr('class', 'cl-chart-title cl-mark');
  const x = d3.scaleLinear();
  const y = d3.scaleLinear();
  const cache = new Map<number, Point[]>();
  const computing = new Set<number>();
  let size = { w: 0, h: 0 };
  let shown = { tills: 0, rho: 0, today: { snake: 0, lines: 0 } };

  /** Computes the curve for `tills` in small chunks so the page keeps moving, then draws it. */
  function compute(tills: number): void {
    if (cache.has(tills) || computing.has(tills)) return;
    computing.add(tills);
    const out: Point[] = [];
    const step = (): void => {
      out.push(...waitCurve(tills, CURVE_SEEDS, HORIZON, RHOS.slice(out.length, out.length + CHUNK)));
      if (out.length < RHOS.length) {
        after(0, step);
        return;
      }
      computing.delete(tills);
      cache.set(tills, out);
      draw();
    };
    after(0, step);
  }

  function draw(): void {
    const data = cache.get(shown.tills);
    if (!data || size.w < 60) return;
    x.domain([RHOS[0] ?? 0.4, RHOS[RHOS.length - 1] ?? 0.98]).range([M.l, size.w - M.r]);
    y.domain([0, d3.max([...data.flatMap((d) => [d.snake, d.lines]), shown.today.snake, shown.today.lines]) ?? 1])
      .nice(3)
      .range([size.h - M.b, M.t]);
    gx.attr('transform', `translate(0,${size.h - M.b})`).call(
      d3.axisBottom(x).tickValues([0.4, 0.6, 0.8, 0.95]).tickFormat(d3.format('.0%')).tickSize(3),
    );
    gy.attr('transform', `translate(${M.l},0)`).call(d3.axisLeft(y).ticks(3).tickSize(-(size.w - M.l - M.r)).tickFormat(d3.format('~g')));
    (['snake', 'lines'] as const).forEach((key, k) => {
      paths[k]?.attr('d', d3.line<(typeof data)[number]>().x((d) => x(d.rho)).y((d) => y(d[key])).curve(d3.curveMonotoneX)(data));
    });
    const hi = d3.bisector((d: Point) => d.rho).left(data, shown.rho);
    const a = data[Math.max(0, hi - 1)];
    const b = data[Math.min(data.length - 1, hi)];
    if (!a || !b) return;
    const u = b.rho > a.rho ? Math.max(0, Math.min(1, (shown.rho - a.rho) / (b.rho - a.rho))) : 0;
    const near = { snake: a.snake + (b.snake - a.snake) * u, lines: a.lines + (b.lines - a.lines) * u };
    const mx = x(shown.rho);
    marker.attr('x1', mx).attr('x2', mx).attr('y1', M.t).attr('y2', size.h - M.b);
    const left = mx > size.w * 0.62;
    mark.attr('x', left ? mx - 4 : mx + 4).attr('y', M.t + 8).attr('text-anchor', left ? 'end' : 'start').text(`typical afternoon at ${Math.round(shown.rho * 100)}%`);
    legend.attr('x', left ? mx - 4 : mx + 4).attr('y', M.t + 18).attr('text-anchor', left ? 'end' : 'start').text('ring: this afternoon');
    (['snake', 'lines'] as const).forEach((key, k) => {
      const yy = y(near[key]);
      dots[k]?.attr('cx', mx).attr('cy', yy);
      rings[k]?.attr('cx', mx).attr('cy', y(shown.today[key]));
      notes[k]?.attr('x', left ? mx - 7 : mx + 7).attr('y', yy + (key === 'snake' ? 13 : -6)).attr('text-anchor', left ? 'end' : 'start').text(`${fmtMin(near[key])} min`);
    });
  }

  return {
    resize(w, h) {
      size = { w, h };
      svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h]);
      draw();
    },
    update(tills, rho, today) {
      shown = { tills, rho, today };
      compute(tills);
      draw();
    },
  };
}
