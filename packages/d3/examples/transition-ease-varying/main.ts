// transition.easeVarying: a different ease per element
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
      const n = stage.preview ? 10 : 16;
      const y = d3.scaleBand(d3.range(n), [10, height - 24]);
      const x = d3.scaleLinear([0, 1], [30, width - 30]);
      const color = d3.scaleSequential(d3.interpolateYlGnBu).domain([-3, n]);
      const g = svg.selectAll('g').data(d3.range(n)).join('g').attr('transform', (i) => `translate(0,${(y(i) ?? 0) + y.bandwidth() / 2})`);
      g.append('line').attr('x1', x(0)).attr('x2', x(1)).attr('stroke', '#ffffff15');
      const dots = g.append('circle').attr('r', Math.min(7, y.bandwidth() / 2 - 1)).attr('cx', x(0)).attr('fill', (i) => color(i));
      svg.append('text').attr('x', 10).attr('y', height - 6).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11).text('easeVarying((d, i) => easePolyInOut.exponent(0.5 + i * 0.4))');
      let right = true;
      function go(): void {
        dots.transition().duration(2000).easeVarying((_, i) => d3.easePolyInOut.exponent(0.5 + i * 0.4)).attr('cx', x(right ? 1 : 0));
        right = !right;
      }
      go();
      if (stage.bar) button(stage.bar, 'run', go);
      stage.every(2600, go);
    },
    { height: 380 },
  );

export default mount;
