// Palette Lab: the lightness (L*) line chart and the per-stop contrast list
import * as d3 from 'd3';
import { COPY } from './data.ts';
import type { Note } from './vision.ts';
import type { Sized } from './viewutil.ts';

export interface ChartView extends Sized {
  draw(profile: number[], note: Note, stops: string[]): void;
}

const WARN = '#ffb454';

export function createChart(host: HTMLElement): ChartView {
  const svg = d3.create('svg').attr('class', 'pl-chart').attr('role', 'img').attr('aria-label', COPY.chart);
  host.append(svg.node()!);
  const grid = svg.append('g').attr('class', 'pl-grid');
  const flag = svg.append('rect').attr('class', 'pl-flag').attr('fill', WARN).attr('fill-opacity', 0.16);
  const ideal = svg.append('path').attr('class', 'pl-ideal');
  const line = svg.append('path').attr('class', 'pl-line');
  const dots = svg.append('g');
  const m = { l: 28, r: 8, t: 8, b: 20 };
  const x = d3.scaleLinear().domain([0, 1]);
  const y = d3.scaleLinear().domain([0, 100]);
  let last: Parameters<ChartView['draw']> | null = null;

  grid
    .selectAll('text.y')
    .data([0, 50, 100])
    .join('text')
    .attr('class', 'y')
    .attr('text-anchor', 'end')
    .attr('dominant-baseline', 'middle')
    .text((d) => d);
  grid
    .selectAll('text.x')
    .data([0, 0.5, 1])
    .join('text')
    .attr('class', 'x')
    .attr('text-anchor', (_, i) => ['start', 'middle', 'end'][i] ?? 'middle')
    .text((d) => `${d * 100}%`);
  grid.selectAll('line').data([0, 50, 100]).join('line');
  dots.selectAll('circle').data(d3.range(7)).join('circle').attr('r', 4.5);

  function paint(): void {
    if (!last) return;
    const [profile, note, stops] = last;
    const n = profile.length;
    const toX = (i: number): number => x(i / (n - 1));
    const path = d3
      .line<number>()
      .x((_, i) => toX(i))
      .y((d) => y(d));
    line.attr('d', path(profile));
    const [a, b] = [profile[0] ?? 0, profile[n - 1] ?? 0];
    ideal.attr('d', path(profile.map((_, i) => a + ((b - a) * i) / (n - 1))));
    flag
      .attr('display', note.span ? null : 'none')
      .attr('x', x(note.span?.[0] ?? 0))
      .attr('width', Math.max(0, x(note.span?.[1] ?? 0) - x(note.span?.[0] ?? 0)))
      .attr('y', y(100))
      .attr('height', y(0) - y(100));
    dots
      .selectAll<SVGCircleElement, number>('circle')
      .attr('cx', (k) => x(k / 6))
      .attr('cy', (k) => y(profile[Math.round((k / 6) * (n - 1))] ?? 0))
      .attr('fill', (k) => stops[k] ?? '#888');
  }

  return {
    resize(w, h) {
      svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h]);
      x.range([m.l, w - m.r]);
      y.range([h - m.b, m.t]);
      grid.selectAll<SVGLineElement, number>('line').attr('x1', m.l).attr('x2', w - m.r).attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
      grid.selectAll<SVGTextElement, number>('text.y').attr('x', m.l - 6).attr('y', (d) => y(d));
      grid.selectAll<SVGTextElement, number>('text.x').attr('x', (d) => x(d)).attr('y', h - 5);
      paint();
    },
    draw(profile, note, stops) {
      last = [profile, note, stops];
      paint();
    },
  };
}

export interface ContrastView {
  draw(stops: string[], ratios: number[]): void;
}

const ratio = d3.format('.1f');

/** Seven cells, one per stop: swatch, WCAG ratio against the background, a mark under 3:1. */
export function createContrast(host: HTMLElement): ContrastView {
  const cells = d3
    .select(host)
    .selectAll('div')
    .data(d3.range(7))
    .join('div')
    .attr('class', 'pl-cell');
  cells.append('span').attr('class', 'pl-cell-sw');
  cells.append('span').attr('class', 'pl-cell-r');
  cells.append('span').attr('class', 'pl-cell-m');
  return {
    draw(stops, ratios) {
      cells.each(function (k) {
        const r = ratios[k] ?? 1;
        const low = r < 3;
        const cell = d3.select(this);
        cell.classed('low', low);
        cell.select<HTMLSpanElement>('.pl-cell-sw').style('background', stops[k] ?? '#000');
        cell.select('.pl-cell-r').text(`${ratio(r)}:1`);
        cell.select('.pl-cell-m').text(low ? 'under 3' : '');
      });
    },
  };
}
