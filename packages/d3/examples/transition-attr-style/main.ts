// Transitions of attributes and styles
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
      const n = stage.preview ? 24 : 48;
      const random = d3.randomUniform.source(d3.randomLcg(2))(0, 1);
      const cols = Math.ceil(Math.sqrt((n * width) / height));
      const cell = Math.min(width / cols, height / Math.ceil(n / cols));
      const g = svg.append('g').selectAll('rect').data(d3.range(n)).join('rect')
        .attr('x', (i) => (i % cols) * cell + cell / 2).attr('y', (i) => Math.floor(i / cols) * cell + cell / 2)
        .attr('width', cell * 0.7).attr('height', cell * 0.7).attr('transform', 'rotate(0)').attr('fill', '#4cc9f0').style('opacity', 1);
      function go(): void {
        g.transition().duration(1200).ease(d3.easeCubicInOut)
          .attr('width', () => cell * (0.3 + 0.6 * random())).attr('height', () => cell * (0.3 + 0.6 * random()))
          .attr('rx', () => cell * 0.3 * random())
          .attr('fill', () => d3.interpolateTurbo(random()))
          .style('opacity', () => 0.4 + 0.6 * random())
          .attr('transform', (i) => `rotate(${Math.floor(random() * 180) - 90} ${(i % cols) * cell + cell / 2} ${Math.floor(i / cols) * cell + cell / 2})`);
      }
      go();
      if (stage.bar) button(stage.bar, 'transition again', go);
      stage.every(1700, go);
    },
    { height: 380 },
  );

export default mount;
