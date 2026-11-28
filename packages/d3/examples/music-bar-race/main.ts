// RIAA revenue as a bar chart race: keyed joins and transitions, one year per step
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { riaa } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const data = await riaa(); // format, group, year, revenue (millions of dollars)
      const { width, height } = stage;
      const top = stage.preview ? 6 : 12; // bars shown
      const step = stage.preview ? 900 : 1100; // ms per year
      const margin = { top: 6, right: 64, bottom: 6, left: stage.preview ? 104 : 220 }; // names sit left of the bars

      // Revenue by year, then by format; the years in order.
      const byYear = d3.group(data, (d) => +d.year);
      const years = [...byYear.keys()].sort(d3.ascending);
      const groups = [...d3.union(data.map((d) => d.group))];
      const color = d3.scaleOrdinal(groups, d3.schemeTableau10);

      const x = d3.scaleLinear([0, 1], [margin.left, width - margin.right]);
      const y = d3
        .scaleBand<number>()
        .domain(d3.range(top + 1)) // one spare rank below the last: bars leaving slide into it
        .range([margin.top, height - margin.bottom])
        .padding(0.12);
      const money = d3.format('$,.0f');

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const bars = svg.append('g');
      const yearLabel = svg
        .append('text')
        .attr('x', width - 12)
        .attr('y', height - 14)
        .attr('text-anchor', 'end')
        .attr('fill', 'currentColor')
        .attr('opacity', 0.35)
        .attr('font-size', stage.preview ? 34 : 64)
        .attr('font-weight', 700);

      type Row = (typeof data)[number];
      function show(year: number): void {
        const ranked = d3.sort(byYear.get(year) ?? [], (d) => -d.revenue).slice(0, top);
        x.domain([0, d3.max(ranked, (d) => d.revenue) ?? 1]);
        const t = d3.transition().duration(step).ease(d3.easeLinear); // shared timing for every bar

        // Keyed by format: the same bar moves to its new rank instead of being redrawn.
        bars
          .selectAll<SVGGElement, Row>('g')
          .data(ranked, (d) => d.format)
          .join(
            (enter) => {
              const g = enter.append('g').attr('transform', `translate(0,${y(top)})`).attr('opacity', 0);
              g.append('rect').attr('x', x(0)).attr('height', y.bandwidth()).attr('rx', 2).attr('fill', (d) => color(d.group));
              g.append('text').attr('class', 'name').attr('x', x(0) - 6).attr('dy', '0.35em').attr('text-anchor', 'end').attr('fill', 'currentColor');
              g.append('text').attr('class', 'value').attr('dy', '0.35em').attr('fill', 'currentColor');
              return g;
            },
            (update) => update,
            (exit) => exit.transition(t).attr('transform', `translate(0,${y(top)})`).attr('opacity', 0).remove(),
          )
          .call((g) => g.select<SVGTextElement>('.name').attr('y', y.bandwidth() / 2).text((d) => d.format))
          .call((g) => g.select<SVGTextElement>('.value').attr('y', y.bandwidth() / 2))
          .transition(t)
          .attr('transform', (_, i) => `translate(0,${y(i)})`)
          .attr('opacity', 1)
          .call((g) => g.select<SVGRectElement>('rect').attr('width', (d) => x(d.revenue) - x(0)))
          .call((g) =>
            g
              .select<SVGTextElement>('.value')
              .attr('x', (d) => x(d.revenue) + 4)
              .textTween(function (d) {
                const from = Number((this.textContent ?? '').replace(/[^\d.]/g, '')) || 0;
                const i = d3.interpolateRound(from, d.revenue);
                return (t) => money(i(t));
              }),
          );
        yearLabel.text(String(new Date(year).getUTCFullYear()));
      }

      // In the page before the first step: selection.transition(t) finds t on an ancestor.
      svg.attr('font-size', stage.preview ? 10 : 13);
      stage.root.append(svg.node()!);

      // d3.interval steps through the years and loops back to 1973.
      let i = 0;
      show(years[0] ?? 0);
      stage.own(d3.interval(() => show(years[(i = (i + 1) % years.length)] ?? 0), step));
    },
    { height: 460 },
  );

export default mount;
