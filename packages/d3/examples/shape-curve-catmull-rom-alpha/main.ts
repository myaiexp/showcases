// curveCatmullRom.alpha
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
      // very uneven spacing: pairs of close points joined by long gaps
      const pts: [number, number][] = [[0.05, 0.75], [0.2, 0.35], [0.24, 0.3], [0.28, 0.4], [0.7, 0.75], [0.74, 0.3], [0.78, 0.25], [0.95, 0.6]].map(([a, b]) => [a! * width, 24 + b! * (height - 44)]);
      const fixed = [0, 0.5, 1];
      const colors = ['#f72585', '#ffd60a', '#4cc9f0'];
      fixed.forEach((a, i) => svg.append('path').attr('d', d3.line().curve(d3.curveCatmullRom.alpha(a))(pts)).attr('fill', 'none').attr('stroke', colors[i]!).attr('stroke-opacity', 0.35).attr('stroke-width', 2));
      const main = svg.append('path').attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 3);
      svg.append('g').selectAll('circle').data(pts).join('circle').attr('r', 4).attr('fill', '#fff').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]);
      const label = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      svg.append('text').attr('x', width - 10).attr('y', 16).attr('text-anchor', 'end').attr('font-size', 11).attr('fill', '#9aa3b2').text('faint: alpha 0 · 0.5 · 1');
      function draw(alpha: number): void {
        main.attr('d', d3.line().curve(d3.curveCatmullRom.alpha(alpha))(pts));
        label.text(`alpha(${alpha.toFixed(2)})`);
      }
      if (stage.bar) { slider(stage.bar, 'alpha', [0, 1, 0.01], 0.5, draw); draw(0.5); }
      else stage.own(d3.timer((t) => draw(0.5 + 0.5 * Math.sin(t / 1100))));
    },
    { height: 340 },
  );

export default mount;
