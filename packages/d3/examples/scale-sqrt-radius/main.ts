// Square-root scale: circle area
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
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
      const values = [1, 2, 4, 8, 16, 32, 64];
      const maxR = Math.min(height * 0.3, width / 16);
      // the point of the example: sqrt makes r² ∝ value
      const sqrt = d3.scaleSqrt([0, 64], [0, maxR]);
      const linear = d3.scaleLinear([0, 64], [0, maxR]);
      const x = d3.scalePoint(values.map(String), [maxR + 8, width - maxR - 8]);
      const color = d3.scaleSequential(d3.interpolateRdYlBu).domain([64, 1]);
      const g = svg.append('g');
      const rows = [
        { y: height * 0.32, label: 'scaleSqrt: area ∝ value', scale: sqrt },
        { y: height * 0.76, label: 'scaleLinear: radius ∝ value', scale: linear },
      ];
      svg.selectAll('text.t').data(rows).join('text').attr('class', 't').attr('x', 8).attr('y', (d) => d.y - maxR - 6).attr('fill', '#9aa3b2').attr('font-size', 11).text((d) => d.label);
      const circles = g.selectAll('g').data(rows).join('g').selectAll('circle').data((row) => values.map((v) => ({ v, row }))).join('circle')
        .attr('cx', (d) => x(String(d.v)) ?? 0).attr('cy', (d) => d.row.y).attr('fill', (d) => color(d.v)).attr('fill-opacity', 0.85).attr('r', 0);
      svg.append('g').selectAll('text').data(values).join('text').attr('x', (d) => x(String(d)) ?? 0).attr('y', height - 6).attr('text-anchor', 'middle').attr('fill', 'currentColor').text((d) => d);

      function draw(showLinear: boolean): void {
        circles.transition().duration(700).attr('r', (d) => (d.row.scale === linear && !showLinear ? 0 : d.row.scale(d.v)));
      }
      if (stage.bar) toggle(stage.bar, 'show linear radius', true, draw);
      draw(true);
      if (stage.preview) stage.every(1600, (i) => draw(i % 2 === 0));
    },
    { height: 300 },
  );

export default mount;
