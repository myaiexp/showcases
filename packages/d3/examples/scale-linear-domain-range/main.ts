// Linear scale: domain to range
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [0, 0, width, height])
        .attr('font-family', 'system-ui, sans-serif')
        .attr('font-size', stage.preview ? 10 : 12);
      stage.root.append(svg.node()!);
      const m = 30;
      const top = 44;
      const bottom = height - 52;
      const values = d3.range(0, 101, 10);

      // The ruler never changes; x is the scale this example is about.
      const ruler = d3.scaleLinear([0, 100], [m, width - m]);
      const x = d3.scaleLinear().domain([0, 100]).range([m, width - m]);
      const color = d3.scaleLinear([0, 100], ['#4cc9f0', '#f72585']);

      svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('ruler: scaleLinear([0, 100], [m, width - m])');
      const ribbons = svg
        .append('g')
        .attr('fill', 'none')
        .selectAll('path')
        .data(values)
        .join('path')
        .attr('stroke', (d) => color(d))
        .attr('stroke-width', 2)
        .attr('stroke-opacity', 0.8);
      const dotsTop = svg
        .append('g')
        .selectAll('circle')
        .data(values)
        .join('circle')
        .attr('r', 4)
        .attr('cx', (d) => ruler(d))
        .attr('cy', top)
        .attr('fill', (d) => color(d));
      const dotsBottom = svg
        .append('g')
        .selectAll('circle')
        .data(values)
        .join('circle')
        .attr('r', 4)
        .attr('cy', bottom)
        .attr('fill', (d) => color(d));
      const axis = svg.append('g').attr('transform', `translate(0,${bottom + 10})`);
      const label = svg.append('text').attr('x', 8).attr('y', height - 8).attr('fill', 'currentColor');

      function draw(d0: number, d1: number): void {
        x.domain([d0, d1]);
        ribbons.attr('d', (d) => `M${ruler(d)},${top}C${ruler(d)},${(top + bottom) / 2} ${x(d)},${(top + bottom) / 2} ${x(d)},${bottom}`);
        dotsBottom.attr('cx', (d) => x(d));
        axis.call(d3.axisBottom(x).ticks(6));
        label.text(`scaleLinear().domain([${d0.toFixed(0)}, ${d1.toFixed(0)}]).range([${m}, ${width - m}])`);
      }

      if (stage.bar) {
        let a = 0;
        let b = 100;
        slider(stage.bar, 'domain start', [-100, 90, 1], a, (v) => draw((a = v), b));
        slider(stage.bar, 'domain end', [10, 200, 1], b, (v) => draw(a, (b = v)));
        draw(a, b);
      } else {
        stage.own(d3.timer((t) => draw(-30 + 30 * Math.sin(t / 1100), 100 + 45 * Math.cos(t / 1700))));
      }
    },
    { height: 320 },
  );

export default mount;
