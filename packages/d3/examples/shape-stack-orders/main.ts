// Stack: order
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { riaaWide } from '../../shared/B-riaa.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { width, height } = stage;
      const { keys, rows } = await riaaWide();
      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height])
        .attr('font-family', 'system-ui, sans-serif')
        .attr('font-size', stage.preview ? 10 : 12);
      stage.root.append(svg.node()!);
      const m = { t: 24, r: 10, b: 24, l: 40 };
      const x = d3.scaleUtc(d3.extent(rows, (d) => d.year) as [Date, Date], [m.l, width - m.r]);
      const color = d3.scaleOrdinal(keys, d3.schemeObservable10);
      const orders: Record<string, (s: d3.Series<unknown, string>) => Iterable<number>> = {
        stackOrderNone: d3.stackOrderNone, stackOrderAscending: d3.stackOrderAscending, stackOrderDescending: d3.stackOrderDescending,
        stackOrderInsideOut: d3.stackOrderInsideOut, stackOrderReverse: d3.stackOrderReverse, stackOrderAppearance: d3.stackOrderAppearance,
      } as never;
      const names = Object.keys(orders);
      const y = d3.scaleLinear([0, 20000], [height - m.b, m.t]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(6));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5, '~s'));
      const layers = svg.append('g').selectAll('path').data(keys).join('path').attr('fill', (k) => color(k)).attr('fill-opacity', 0.9);
      const label = svg.append('text').attr('x', m.l + 6).attr('y', 14).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      const legend = svg.append('g').attr('display', stage.preview ? 'none' : null).attr('transform', `translate(${width - 90},${m.t + 6})`).selectAll('text').data(keys).join('text').attr('y', (_, i) => i * 13).attr('fill', (k) => color(k)).attr('font-size', 10).text((k) => `● ${k}`);
      void legend;
      function draw(name: string): void {
        const series = d3.stack<{ year: Date } & Record<string, number>, string>().keys(keys).value((d, k) => d[k] ?? 0).order(orders[name] as never)(rows);
        const area = d3.area<d3.SeriesPoint<{ year: Date } & Record<string, number>>>().x((d) => x(d.data.year)).y0((d) => y(d[0])).y1((d) => y(d[1]));
        layers.data(series).transition().duration(800).attr('d', area);
        label.text(stage.preview ? name.replace(/^stack(Order|Offset)/, '') : `stack.order(d3.${name})`);
      }
      if (stage.bar) select(stage.bar, 'order', names, names[0]!, draw);
      draw(names[0]!);
      if (stage.preview) stage.every(2000, (i) => draw(names[i % names.length]!));
    },
    { height: 380 },
  );

export default mount;
