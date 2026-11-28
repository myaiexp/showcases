// Data: datum and what children inherit
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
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
      const half = width / 2;
      const random = d3.randomUniform.source(d3.randomLcg(12))(0.15, 1);
      const y = d3.scaleLinear([0, 1], [height - 36, 40]);
      const x = d3.scaleBand(d3.range(6), [14, half - 14]).padding(0.25);
      svg.append('text').attr('x', 12).attr('y', 18).attr('fill', '#9aa3b2').attr('font-size', 11).text(stage.preview ? 'select() inherits' : 'select() inherits the group datum');
      svg.append('text').attr('x', half + 14).attr('y', 18).attr('fill', '#9aa3b2').attr('font-size', 11).text(stage.preview ? 'datum(points)' : 'datum(points) rebinds one node');
      const groups = svg.append('g').selectAll('g').data(d3.range(6)).join('g').attr('transform', (d) => `translate(${x(d)},0)`);
      groups.append('rect').attr('class', 'kid').attr('width', x.bandwidth()).attr('rx', 3).attr('fill', '#4cc9f0');
      // selectAll does not propagate data: its rects keep what they were bound to (nothing)
      groups.append('rect').attr('class', 'ghost').attr('width', x.bandwidth()).attr('y', height - 34).attr('height', 4).attr('fill', '#666');
      const line = d3.line<number>((d, i) => half + 18 + (i * (half - 36)) / 11, (d) => y(d)).curve(d3.curveMonotoneX);
      const path = svg.append('path').attr('fill', 'none').attr('stroke', '#f72585').attr('stroke-width', 3);
      const dots = svg.append('g');

      function draw(): void {
        const values = d3.range(6).map(() => random());
        groups.data(values);                                    // bind a number to every group
        groups.select('.kid').transition().duration(700)      // select: the rect gets the same number
          .attr('y', (d) => y(d as number)).attr('height', (d) => y(0) - y(d as number));
        const points = d3.range(12).map(() => random());
        path.datum(points).transition().duration(700).attr('d', (d) => line(d));
        dots.selectAll('circle').data(points).join('circle').attr('r', 3.5).attr('fill', '#fff').transition().duration(700).attr('cx', (_, i) => half + 18 + (i * (half - 36)) / 11).attr('cy', (d) => y(d));
      }
      draw();
      if (stage.bar) button(stage.bar, 'rebind', draw);
      stage.every(1800, draw);
    },
    { height: 280 },
  );

export default mount;
