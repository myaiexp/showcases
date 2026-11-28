// Restyle an axis by selecting its generated .domain, .tick line and .tick text
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const m = { top: 16, right: 16, bottom: 26, left: 36 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const rnd = d3.randomLcg(5);
      const data = d3.range(24).map((i) => ({ i, v: 30 + 45 * Math.abs(Math.sin(i / 4)) + rnd() * 20 }));
      const x = d3.scaleBand(d3.range(24), [m.left, width - m.right]).padding(0.25);
      const y = d3.scaleLinear([0, 100], [height - m.bottom, m.top]);
      const color = d3.scaleSequential(d3.interpolateRdYlGn).domain([100, 0]);

      svg.append('g').selectAll('rect').data(data).join('rect').attr('x', (d) => x(d.i)!).attr('width', x.bandwidth()).attr('y', (d) => y(d.v)).attr('height', (d) => y(0) - y(d.v)).attr('fill', (d) => color(d.v)).attr('opacity', 0.55);

      const gx = svg.append('g').attr('transform', `translate(0,${height - m.bottom})`).call(d3.axisBottom(x).tickValues(x.domain().filter((i) => i % 4 === 0)).tickSize(0).tickPadding(6));
      gx.select('.domain').remove();

      const gy = svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(y).ticks(5).tickSize(-(width - m.left - m.right)));
      gy.select('.domain').remove();
      gy.selectAll<SVGLineElement, number>('.tick line').attr('stroke-dasharray', '2 4').attr('stroke-opacity', 0.5);
      const text = gy.selectAll<SVGTextElement, number>('.tick text').attr('x', -6).attr('fill', (d) => color(d)).attr('font-weight', 700);
      gy.selectAll<SVGGElement, number>('.tick').filter((d) => d === 50).select('line').attr('stroke', '#e9c46a').attr('stroke-dasharray', null).attr('stroke-opacity', 1);

      // Something to watch: the labels pulse in turn, selected by index.
      stage.own(
        d3.timer((t) => {
          const k = Math.floor(t / 500) % 5;
          text.attr('font-size', (_, i) => (i === k ? 14 : 10));
        }),
      );
    },
    { height: 340 },
  );

export default mount;
