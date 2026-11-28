// d3.transition: one timeline, many selections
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
      const third = width / 3;
      const bars = svg.append('g').selectAll('rect').data(d3.range(5)).join('rect').attr('x', (i) => 14 + i * (third - 28) / 5).attr('width', (third - 28) / 5 - 4).attr('y', height - 40).attr('height', 0).attr('fill', '#4cc9f0');
      const dial = svg.append('g').attr('transform', `translate(${third * 1.5},${height / 2})`);
      const R = Math.min(third / 2 - 12, height / 2 - 30);
      dial.append('circle').attr('r', R).attr('fill', 'none').attr('stroke', '#ffffff30');
      const needle = dial.append('line').attr('y2', -R * 0.9).attr('stroke', '#f72585').attr('stroke-width', 4).attr('stroke-linecap', 'round');
      const num = svg.append('text').attr('x', third * 2.5).attr('y', height / 2).attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', '#ffd60a').attr('font-size', Math.min(44, third / 3)).attr('font-weight', 700).text('0');
      const note = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11).text('const t = d3.transition().duration(1400).ease(easeCubicInOut)');
      const random = d3.randomUniform.source(d3.randomLcg(4))(0, 1);
      let last = 0;
      function go(): void {
        const t = d3.transition().duration(1400).ease(d3.easeCubicInOut);
        const v = random();
        const hs = d3.range(5).map(() => 20 + random() * (height - 100));
        bars.transition(t).attr('height', (_, i) => hs[i]!).attr('y', (_, i) => height - 40 - hs[i]!);
        needle.transition(t).attr('transform', `rotate(${-120 + v * 240})`);
        num.transition(t).textTween(() => { const i = d3.interpolateRound(last, Math.round(v * 100)); return (u) => `${i(u)}`; });
        last = Math.round(v * 100);
      }
      void note;
      go();
      if (stage.bar) button(stage.bar, 'go', go);
      stage.every(2200, go);
    },
    { height: 280 },
  );

export default mount;
