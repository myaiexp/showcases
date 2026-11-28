// RIAA revenue by format, stacked and morphing between stack offsets
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { riaa } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const offsets = {
  wiggle: d3.stackOffsetWiggle,
  silhouette: d3.stackOffsetSilhouette,
  none: d3.stackOffsetNone,
  expand: d3.stackOffsetExpand,
} as const;
type OffsetName = keyof typeof offsets;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const data = await riaa(); // format, group, year, revenue (millions of dollars)
      const { width, height } = stage;
      const margin = { top: 8, right: 10, bottom: 22, left: 10 };

      // One series per format, one point per year: index by year, then by format.
      const formats = d3.union(data.map((d) => d.format));
      const byYear = d3.index(data, (d) => d.year, (d) => d.format);
      const groupOf = new Map(data.map((d) => [d.format, d.group]));
      const stack = d3
        .stack<[Date, d3.InternMap<string, (typeof data)[number]>]>()
        .keys(formats)
        .value(([, D], key) => D.get(key)?.revenue ?? 0)
        .order(d3.stackOrderInsideOut);

      // Each format takes its family's hue (vinyl, tape, disc…), darker or brighter per member.
      const groups = [...d3.union(data.map((d) => d.group))];
      const hue = d3.scaleOrdinal(groups, d3.schemeTableau10);
      const shade = (format: string): string => {
        const group = groupOf.get(format) ?? '';
        const siblings = [...formats].filter((f) => groupOf.get(f) === group);
        const k = (siblings.indexOf(format) - (siblings.length - 1) / 2) * 0.55;
        return d3.color(hue(group))?.brighter(k).formatHex() ?? '#888';
      };

      const x = d3.scaleUtc(d3.extent(data, (d) => d.year) as [Date, Date], [margin.left, width - margin.right]);
      const y = d3.scaleLinear().range([height - margin.bottom, margin.top]);
      const area = d3
        .area<d3.SeriesPoint<[Date, unknown]>>()
        .x((d) => x(d.data[0]))
        .y0((d) => y(d[0]))
        .y1((d) => y(d[1]))
        .curve(d3.curveBasis);

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const layers = svg.append('g');
      svg
        .append('g')
        .attr('transform', `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(x).ticks(width / 90).tickSizeOuter(0));
      const caption = svg
        .append('text')
        .attr('x', margin.left + 4)
        .attr('y', margin.top + 12)
        .attr('fill', 'currentColor')
        .attr('font-size', stage.preview ? 11 : 13);

      // A legend of the format families, full view only.
      if (!stage.preview) {
        const legend = svg
          .append('g')
          .attr('font-size', 12)
          .selectAll('g')
          .data(groups)
          .join('g')
          .attr('transform', (_, i) => `translate(${margin.left + 4 + i * 96},${margin.top + 22})`);
        legend.append('rect').attr('width', 12).attr('height', 12).attr('rx', 2).attr('fill', hue);
        legend.append('text').attr('x', 18).attr('y', 10).attr('fill', 'currentColor').text((d) => d);
      }

      function draw(name: OffsetName, ms: number): void {
        const series = stack.offset(offsets[name])(byYear);
        y.domain([d3.min(series, (s) => d3.min(s, (d) => d[0])) ?? 0, d3.max(series, (s) => d3.max(s, (d) => d[1])) ?? 1]);
        layers
          .selectAll('path')
          .data(series, (d) => (d as d3.Series<unknown, string>).key)
          .join((enter) =>
            enter
              .append('path')
              .attr('fill', (d) => shade(d.key))
              .call((p) => p.append('title').text((d) => `${d.key} (${groupOf.get(d.key)})`)),
          )
          .transition()
          .duration(ms)
          .attr('d', area);
        caption.text(`stackOffset${name[0]?.toUpperCase()}${name.slice(1)}`);
      }

      draw('wiggle', 0);
      if (stage.bar) select(stage.bar, 'offset', Object.keys(offsets) as OffsetName[], 'wiggle', (v) => draw(v, 1200));
      // Cards step through the offsets on their own.
      if (stage.preview) {
        const names = Object.keys(offsets) as OffsetName[];
        stage.every(2600, (i) => draw(names[i % names.length] ?? 'wiggle', 1200));
      }
      stage.root.append(svg.node()!);
    },
    { height: 460 },
  );

export default mount;
