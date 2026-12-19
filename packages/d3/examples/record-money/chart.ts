// The chart: morphing areas, axes and direct labels (notes, strip, hover live apart)
import * as d3 from 'd3';
import { colorOf, labelOf } from './data.ts';
import { type Frame, motion } from './frame.ts';
import { createHover } from './hover.ts';
import type { Layout } from './layout.ts';
import { createNotes } from './notes.ts';
import { type Range, createStrip } from './strip.ts';
import { type Facts, type Mode, type Series, type View, focusOf, layers, modeOf, rangeOf } from './story.ts';

type Layer = { group: string; points: [number, number][] };

let uid = 0;
const yearStamp = (y: number): Date => new Date(Date.UTC(y, 0, 1));
const yearText = (v: Date | d3.NumberValue): string => d3.utcFormat('%Y')(new Date(+v));
const YEAR_MS = 365.25 * 864e5;
const UNIT: Record<Mode, string> = {
  total: 'US recorded music revenue per year, billions of dollars, inflation-adjusted',
  stack: 'US recorded music revenue per year, billions of dollars, inflation-adjusted',
  share: "Share of each year's revenue",
};

export interface Chart {
  el: HTMLElement;
  layout(l: Layout): void;
  show(view: View, animate: boolean): void;
  /** Zooms to whole years [from, to] (null: all of them) and moves the brush with it. */
  zoom(range: [number, number] | null, animate: boolean): void;
  /** The card's one-line caption over the chart. */
  caption(kicker: string, title: string): void;
}

export function createChart(s: Series, f: Facts, interactive: boolean): Chart {
  const clipId = `rm-clip-${++uid}`;
  const el = document.createElement('div');
  el.className = 'rm-chart';
  const cap = document.createElement('div');
  cap.className = 'rm-caption';
  const [capKicker, capTitle] = [document.createElement('b'), document.createElement('span')];
  cap.append(capKicker, capTitle);
  const svg = d3.create('svg').attr('class', 'rm-svg').attr('role', 'img').attr('aria-label', `US recorded music revenue by format, ${f.first} to ${f.last}`);
  el.append(svg.node()!, cap);

  const full: Range = [s.years[0]!, s.years[s.years.length - 1]!];
  const sets: Record<Mode, Layer[]> = { total: layers(s, 'total'), stack: layers(s, 'stack'), share: layers(s, 'share') };
  const x = d3.scaleUtc(full, [0, 1]);
  const y = d3.scaleLinear([0, 1], [1, 0]);
  let L: Layout | null = null;
  let view: View = 'total';
  let explore: Range | null = null;
  let frame: Frame | null = null;

  svg.append('defs').append('clipPath').attr('id', clipId).append('rect').attr('class', 'clip');
  const plot = svg.append('g').attr('class', 'plot');
  const gy = plot.append('g').attr('class', 'axis axis-y');
  const clipped = plot.append('g').attr('clip-path', `url(#${clipId})`);
  const totalFill = clipped.append('path').attr('class', 'total-fill');
  const layerSel = clipped
    .append('g')
    .selectAll<SVGPathElement, Layer>('path')
    .data(sets.stack, (d) => d.group)
    .join('path')
    .attr('class', 'layer')
    .attr('fill', (d) => colorOf(d.group));
  const totalLine = clipped.append('path').attr('class', 'total-line');
  const labelSel = plot
    .append('g')
    .attr('class', 'group-labels')
    .selectAll<SVGTextElement, string>('text')
    .data(s.groups)
    .join('text')
    .text(labelOf);
  const notes = createNotes(plot, s, f);
  const hover = createHover(plot, el, s, () => frame!);
  const gx = plot.append('g').attr('class', 'axis axis-x');
  const strip = createStrip(svg.append('g').attr('class', 'strip'), s, (range) => {
    explore = range ? widen(range) : null;
    render(false);
  });

  /** A drag narrower than three years still shows three. */
  function widen([a, b]: Range): Range {
    const min = 3 * YEAR_MS;
    if (+b - +a >= min) return [a, b];
    const mid = (+a + +b) / 2;
    return [new Date(Math.max(+full[0]!, mid - min / 2)), new Date(Math.min(+full[1]!, mid + min / 2))];
  }

  function domainOf(v: View): Range {
    if (v === 'explore') return explore ?? full;
    const r = rangeOf(v, f);
    return r ? [yearStamp(r[0]), yearStamp(r[1])] : full;
  }

  function render(animate: boolean): void {
    if (!L) return;
    const l = L;
    if (!animate) svg.selectAll('*').interrupt('view');
    const mode = modeOf(view);
    const domain = domainOf(view);
    const focus = focusOf(view);
    x.domain(domain).range([0, l.plot.w]);
    const top = d3.max(s.total.filter((_, i) => +s.years[i]! >= +domain[0]! && +s.years[i]! <= +domain[1]!)) ?? 1;
    y.range([l.plot.h, 0]).domain(mode === 'share' ? [0, 1] : [0, top * 1.14]).nice(5);
    frame = { layout: l, x, y, view, mode, domain, animate };

    const area = d3
      .area<[number, number]>()
      .x((_, i) => x(s.years[i]!))
      .y0((p) => y(p[0]))
      .y1((p) => y(p[1]))
      .curve(d3.curveMonotoneX);
    // Share mode parks the total line on the top edge so it glides into place when dollars return.
    const cap1 = mode === 'share' ? s.total.map(() => 1) : s.total;
    const totalArea = d3.area<number>().x((_, i) => x(s.years[i]!)).y0(y(0)).y1((v) => y(v)).curve(d3.curveMonotoneX);
    const totalPath = d3.line<number>().x((_, i) => x(s.years[i]!)).y((v) => y(v)).curve(d3.curveMonotoneX);

    motion(layerSel.data(sets[mode], (d) => d.group), animate)
      .attr('d', (d) => area(d.points))
      .attr('opacity', (d) => (mode === 'total' ? 0 : focus && d.group !== focus ? 0.22 : 0.95));
    motion(totalFill, animate).attr('d', totalArea(cap1)).attr('opacity', mode === 'total' ? 1 : 0);
    motion(totalLine, animate).attr('d', totalPath(cap1)).attr('opacity', mode === 'total' ? 1 : mode === 'stack' ? 0.55 : 0);

    // Direct labels: each band's name where it is thickest on screen, if it is thick enough.
    const margin = 30;
    const spot = new Map(
      sets[mode].map(({ group, points }) => {
        let best = { i: -1, thick: 0 };
        points.forEach(([a, b], i) => {
          const px = x(s.years[i]!);
          const thick = Math.abs(y(a) - y(b));
          if (px >= margin && px <= l.plot.w - margin && thick > best.thick) best = { i, thick };
        });
        const [a, b] = points[Math.max(0, best.i)]!;
        const show = mode !== 'total' && best.thick >= 16 && (!focus || focus === group);
        return [group, { x: x(s.years[Math.max(0, best.i)]!), y: (y(a) + y(b)) / 2 + 4, show }] as const;
      }),
    );
    motion(labelSel, animate)
      .attr('x', (g) => spot.get(g)!.x)
      .attr('y', (g) => spot.get(g)!.y)
      .attr('opacity', (g) => (spot.get(g)!.show ? 1 : 0));

    const years = (+domain[1]! - +domain[0]!) / YEAR_MS;
    const step = years <= 12 ? 1 : years <= 24 ? 2 : years <= 60 ? 5 : 10;
    const every = d3.utcYear.every(l.plot.w < 360 && step < 10 ? step * 2 : step) ?? d3.utcYear;
    const tickText = (v: d3.NumberValue): string => (mode === 'share' ? d3.format('.0%')(v) : +v === 0 ? '0' : '$' + d3.format('~g')(+v / 1000) + 'B');
    const yAxis = d3.axisLeft(y).ticks(5).tickSize(-l.plot.w).tickPadding(8).tickFormat(tickText);
    const xAxis = d3.axisBottom(x).ticks(every).tickSizeOuter(0).tickPadding(6).tickFormat(yearText);
    motion(gy, animate).call(yAxis);
    motion(gx, animate).call(xAxis);
    notes.update(frame);
    if (interactive) cap.textContent = UNIT[mode];

    strip.enable(view === 'explore');
    hover.enable(interactive && view === 'explore');
  }

  return {
    el,
    layout(l) {
      L = l;
      el.style.width = `${l.chart.w}px`;
      el.style.height = `${l.chart.h}px`;
      svg.attr('width', l.chart.w).attr('height', l.chart.h).attr('viewBox', [0, 0, l.chart.w, l.chart.h]);
      plot.attr('transform', `translate(${l.margin.left},${l.margin.top})`);
      svg.select('rect.clip').attr('width', l.plot.w).attr('height', l.plot.h);
      gx.attr('transform', `translate(0,${l.plot.h + 2})`);
      cap.style.left = `${l.margin.left}px`;
      cap.style.right = `${l.margin.right}px`;
      strip.layout(l);
      render(false);
      hover.layout(frame!);
      const domain = view === 'explore' ? explore : rangeOf(view, f) ? domainOf(view) : null;
      strip.set(domain, false);
    },
    show(next, animate) {
      view = next;
      if (next === 'explore') explore = null;
      render(animate);
      strip.set(next === 'explore' ? null : rangeOf(next, f) ? domainOf(next) : null, animate);
    },
    zoom(range, animate) {
      explore = range ? [yearStamp(range[0]), yearStamp(range[1])] : null;
      render(animate);
      strip.set(explore, animate);
    },
    caption(kicker, title) {
      capKicker.textContent = kicker;
      capTitle.textContent = title;
    },
  };
}
