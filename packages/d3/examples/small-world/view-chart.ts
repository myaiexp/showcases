// Small World: the classic chart of separation and clustering against rewiring, with the current network's dots
import * as d3 from 'd3';
import { COLORS, P_MAX, P_MIN, fmtP } from './data.ts';
import type { CurvePoint } from './graph.ts';

export interface Chart {
  resize(w: number, h: number): void;
  /** Puts the current network on the curves: its rewiring p and its L, C relative to the ring. */
  mark(p: number, L: number, C: number): void;
}

export function createChart(box: HTMLElement, curve: CurvePoint[]): Chart {
  const svg = d3.create('svg').attr('class', 'sw-chart');
  box.append(svg.node() as SVGSVGElement);
  const x = d3.scaleLog().domain([P_MIN, P_MAX]);
  const y = d3.scaleLinear().domain([0, 1]);
  const gx = svg.append('g').attr('class', 'sw-axis');
  const gy = svg.append('g').attr('class', 'sw-axis');
  const note = svg.append('text').attr('class', 'sw-note').attr('text-anchor', 'end').text('relative to the ring');
  const guide = svg.append('line').attr('stroke', COLORS.grid).attr('stroke-width', 1).attr('stroke-dasharray', '2 3');
  const series = [
    { key: 'L' as const, color: COLORS.separation },
    { key: 'C' as const, color: COLORS.clustering },
  ];
  const paths = series.map((s) =>
    svg.append('path').attr('fill', 'none').attr('stroke', s.color).attr('stroke-width', 2).attr('stroke-linejoin', 'round'),
  );
  const dots = series.map((s) =>
    svg.append('circle').attr('r', 4.5).attr('fill', s.color).attr('stroke', '#10151f').attr('stroke-width', 1.5),
  );
  const labels = series.map((s, i) =>
    svg.append('text').attr('class', 'sw-curve-label').attr('fill', s.color).text(i === 0 ? 'separation' : 'clustering'),
  );
  let m = { p: 0.01, L: 1, C: 1 };
  let size = { w: 0, h: 0 };

  function draw(): void {
    const { w, h } = size;
    if (w < 40 || h < 40) return;
    const margin = { top: 8, right: 66, bottom: 22, left: 30 };
    x.range([margin.left, w - margin.right]);
    y.range([h - margin.bottom, margin.top]);
    svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h]);
    const ticks = w < 260 ? [1e-4, 1e-2, 1] : [1e-4, 1e-3, 1e-2, 1e-1, 1];
    gx.attr('transform', `translate(0,${h - margin.bottom})`).call(
      d3.axisBottom(x).tickValues(ticks).tickFormat((v) => fmtP(v as number)).tickSizeOuter(0),
    );
    gy.attr('transform', `translate(${margin.left},0)`).call(
      d3.axisLeft(y).tickValues([0, 0.5, 1]).tickFormat(d3.format('.1~f')).tickSize(-(w - margin.left - margin.right)),
    );
    note.attr('x', w - 12).attr('y', margin.top + 12);
    series.forEach((s, i) => {
      const line = d3
        .line<CurvePoint>()
        .x((d) => x(d.p))
        .y((d) => y(d[s.key]))
        .curve(d3.curveMonotoneX);
      paths[i]?.attr('d', line(curve));
      dots[i]?.attr('cx', x(m.p)).attr('cy', y(m[s.key]));
    });
    const ends = series.map((s) => y(curve[curve.length - 1]?.[s.key] ?? 0));
    const [e0 = 0, e1 = 0] = ends;
    const gap = Math.max(0, 12 - Math.abs(e0 - e1)) / 2;
    const ly = e0 <= e1 ? [e0 - gap, e1 + gap] : [e0 + gap, e1 - gap];
    labels.forEach((l, i) =>
      l.attr('x', x(P_MAX) + 6).attr('y', (ly[i] ?? 0) + 3.5),
    );
    guide.attr('x1', x(m.p)).attr('x2', x(m.p)).attr('y1', margin.top).attr('y2', h - margin.bottom);
  }

  return {
    resize(w, h) {
      size = { w, h };
      draw();
    },
    mark(p, L, C) {
      m = { p: Math.min(P_MAX, Math.max(P_MIN, p)), L, C };
      draw();
    },
  };
}
