// The overview strip under the chart: the total as a small area, with a brushX
import * as d3 from 'd3';
import { DURATION } from './frame.ts';
import type { Layout } from './layout.ts';
import type { Series } from './story.ts';

type G = d3.Selection<SVGGElement, undefined, null, undefined>;
export type Range = [Date, Date];

export interface Strip {
  layout(l: Layout): void;
  /** Moves the brush to `range` (null clears it) without telling `onBrush`. */
  set(range: Range | null, animate: boolean): void;
  /** Only the Explore chapter lets the reader draw on it. */
  enable(on: boolean): void;
}

export function createStrip(g: G, s: Series, onBrush: (range: Range | null) => void): Strip {
  const full: Range = [s.years[0]!, s.years[s.years.length - 1]!];
  const xs = d3.scaleUtc(full, [0, 1]);
  const ys = d3.scaleLinear([0, d3.max(s.total) ?? 1], [1, 0]);
  const area = g.append('path').attr('class', 'strip-area');
  const axis = g.append('g').attr('class', 'axis strip-axis');
  const host = g.append('g').attr('class', 'strip-brush');
  let enabled = false;
  let current: Range | null = null;
  const brush = d3
    .brushX<undefined>()
    .handleSize(22)
    .filter((event: MouseEvent) => enabled && !event.ctrlKey && !event.button)
    .on('brush end', (event: d3.D3BrushEvent<undefined>) => {
      // Programmatic moves (chapters, reset) carry no sourceEvent: only the reader's drags count.
      if (!event.sourceEvent) return;
      const sel = event.selection as [number, number] | null;
      current = sel ? [xs.invert(sel[0]), xs.invert(sel[1])] : null;
      onBrush(current);
    });
  const pixels = (r: Range | null): [number, number] | null => (r ? [xs(r[0]), xs(r[1])] : null);

  return {
    layout(l) {
      g.attr('transform', `translate(${l.margin.left},${l.strip.top})`);
      xs.range([0, l.plot.w]);
      ys.range([l.strip.h, 0]);
      area.attr('d', d3.area<number>().x((_, i) => xs(s.years[i]!)).y0(l.strip.h).y1((d) => ys(d)).curve(d3.curveMonotoneX)(s.total));
      const ticks = d3.utcYear.every(l.plot.w < 400 ? 20 : 10) ?? d3.utcYear;
      axis.attr('transform', `translate(0,${l.strip.h})`).call(d3.axisBottom(xs).ticks(ticks).tickSize(3).tickFormat((v: Date | d3.NumberValue) => d3.utcFormat('%Y')(new Date(+v))));
      brush.extent([[0, 0], [l.plot.w, l.strip.h]]);
      host.call(brush);
      brush.move(host, pixels(current));
    },
    set(range, animate) {
      current = range;
      if (animate) brush.move(host.transition('view').duration(DURATION).ease(d3.easeCubicInOut), pixels(range));
      else brush.move(host, pixels(range));
    },
    enable(on) {
      enabled = on;
      host.classed('is-on', on);
    },
  };
}
