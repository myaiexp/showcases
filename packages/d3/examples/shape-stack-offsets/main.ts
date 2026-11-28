// Stack: offset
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
      const offsets: Record<string, typeof d3.stackOffsetNone> = {
        stackOffsetNone: d3.stackOffsetNone, stackOffsetExpand: d3.stackOffsetExpand, stackOffsetSilhouette: d3.stackOffsetSilhouette,
        stackOffsetWiggle: d3.stackOffsetWiggle, stackOffsetDiverging: d3.stackOffsetDiverging,
      };
      const names = Object.keys(offsets);
      const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(6));
      const yAxis = svg.append('g').attr('transform', `translate(${m.l},0)`);
      const layers = svg.append('g').selectAll('path').data(keys).join('path').attr('fill', (k) => color(k)).attr('fill-opacity', 0.9);
      const label = svg.append('text').attr('x', m.l + 6).attr('y', 14).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      function draw(name: string): void {
        const series = d3.stack<{ year: Date } & Record<string, number>, string>().keys(keys).value((d, k) => d[k] ?? 0).offset(offsets[name]!)(rows);
        y.domain([d3.min(series, (s) => d3.min(s, (d) => d[0]))!, d3.max(series, (s) => d3.max(s, (d) => d[1]))!]).nice();
        const area = d3.area<d3.SeriesPoint<{ year: Date } & Record<string, number>>>().x((d) => x(d.data.year)).y0((d) => y(d[0])).y1((d) => y(d[1]));
        layers.data(series).transition().duration(900).attr('d', area);
        yAxis.transition().duration(900).call(d3.axisLeft(y).ticks(5, name === 'stackOffsetExpand' ? '%' : '~s') as never);
        label.text(stage.preview ? name.replace(/^stack(Order|Offset)/, '') : `stack.offset(d3.${name})`);
      }
      if (stage.bar) select(stage.bar, 'offset', names, names[0]!, draw);
      draw(names[0]!);
      if (stage.preview) stage.every(2200, (i) => draw(names[i % names.length]!));
    },
    { height: 380 },
  );

export default mount;
