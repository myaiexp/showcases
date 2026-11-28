// A calendar of daily values: utcDays for cells, utcSunday.count for their columns
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { walk } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const series = walk(4 * 365 + 1, 0.77, 100); // daily values from 2024-01-01
      // The day-to-day change, looked up by day.
      const change = new Map(series.slice(1).map((d, i) => [+d.date, d.value - (series[i]?.value ?? d.value)]));
      const color = d3.scaleDiverging([-3, 0, 3], d3.interpolatePiYG);

      const left = preview ? 6 : 34;
      const cell = Math.min((width - left - 8) / 60, (height - 30) / 7); // 53 weeks + month gaps
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const g = svg.append('g').attr('transform', `translate(${left},${preview ? 22 : 26})`);
      const title = svg.append('text').attr('x', left).attr('y', 14).attr('fill', 'currentColor').attr('font-size', preview ? 11 : 14).attr('font-weight', 600);
      if (!preview) {
        g.append('g')
          .selectAll('text')
          .data(['S', 'M', 'T', 'W', 'T', 'F', 'S'])
          .join('text')
          .attr('x', -8)
          .attr('y', (_, i) => (i + 0.75) * cell)
          .attr('text-anchor', 'end')
          .attr('fill', 'currentColor')
          .attr('font-size', 10)
          .text((d) => d);
      }
      const cells = g.append('g');
      const months = g.append('g').attr('fill', 'currentColor').attr('font-size', preview ? 7 : 10);

      // A day's column: Sundays since 1 January (utcSunday.count), plus a small gap per month.
      const column = (d: Date): number => d3.utcSunday.count(d3.utcYear(d), d) + d.getUTCMonth() * 0.6;
      const monthName = d3.utcFormat('%b');

      function show(year: Date): void {
        title.text(`${year.getUTCFullYear()}: daily change`);
        // Every day of the year, one rect each, in its weekday row.
        const days = d3.utcDays(year, d3.utcYear.offset(year, 1));
        cells
          .selectAll('rect')
          .data(days, (d) => (d as Date).getUTCDate() + 100 * (d as Date).getUTCMonth())
          .join('rect')
          .attr('width', cell - 1)
          .attr('height', cell - 1)
          .attr('x', (d) => column(d) * cell)
          .attr('y', (d) => d.getUTCDay() * cell)
          .transition()
          .delay((_, i) => i * 3)
          .attr('fill', (d) => color(change.get(+d) ?? 0));
        const firsts = d3.utcMonths(year, d3.utcYear.offset(year, 1));
        months
          .selectAll('text')
          .data(firsts)
          .join('text')
          .attr('x', (d) => (column(d) + 0.2) * cell)
          .attr('y', 7 * cell + (preview ? 9 : 13))
          .text(monthName);
      }

      const years = d3.utcYears(new Date(Date.UTC(2024, 0, 1)), new Date(Date.UTC(2028, 0, 1)));
      show(years[0] ?? new Date());
      stage.every(3200, (i) => show(years[i % years.length] ?? new Date()));
      stage.root.append(svg.node()!);
    },
    { height: 200 },
  );

export default mount;
