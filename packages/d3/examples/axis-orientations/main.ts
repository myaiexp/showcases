// All four axis orientations framing a plot, retargeted by transitions
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const m = { top: 28, right: 34, bottom: 28, left: 34 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);

      const x = d3.scaleLinear([0, 10], [m.left, width - m.right]);
      const y = d3.scaleLinear([0, 100], [height - m.bottom, m.top]);
      const n = stage.preview ? 4 : 10;

      svg.append('rect').attr('x', m.left).attr('y', m.top).attr('width', width - m.left - m.right).attr('height', height - m.top - m.bottom).attr('fill', '#16202e').attr('stroke', '#2c3d55');
      const top = svg.append('g').attr('transform', `translate(0,${m.top})`).attr('color', '#4cc9a0');
      const bottom = svg.append('g').attr('transform', `translate(0,${height - m.bottom})`).attr('color', '#4c9be8');
      const left = svg.append('g').attr('transform', `translate(${m.left},0)`).attr('color', '#e9c46a');
      const right = svg.append('g').attr('transform', `translate(${width - m.right},0)`).attr('color', '#e76f51');
      const names = [['axisTop', width / 2, m.top + 22], ['axisBottom', width / 2, height - m.bottom - 12]] as const;
      for (const [t, tx, ty] of names) svg.append('text').attr('x', tx).attr('y', ty).attr('text-anchor', 'middle').attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 13).text(t);
      for (const [t, dy] of [['axisLeft', 1], ['axisRight', -1]] as const) {
        svg.append('text').attr('transform', `translate(${dy === 1 ? m.left + 18 : width - m.right - 10},${height / 2}) rotate(-90)`).attr('text-anchor', 'middle').attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 13).text(t);
      }

      function draw(t: number): void {
        const d = [[0, 10, 0, 100], [2, 5, 20, 40], [-5, 15, -50, 150], [100, 200, 0.5, 1]][t % 4]!;
        x.domain([d[0]!, d[1]!]);
        y.domain([d[2]!, d[3]!]);
        const dur = t === 0 ? 0 : 1200;
        top.transition().duration(dur).call(d3.axisTop(x).ticks(n));
        bottom.transition().duration(dur).call(d3.axisBottom(x).ticks(n));
        left.transition().duration(dur).call(d3.axisLeft(y).ticks(n));
        right.transition().duration(dur).call(d3.axisRight(y).ticks(n));
      }
      draw(0);
      stage.every(2200, (i) => draw(i));
    },
    { height: 380 },
  );

export default mount;
