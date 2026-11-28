// curveBundle.beta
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
      const pts: [number, number][] = [[0.06, 0.8], [0.2, 0.2], [0.35, 0.85], [0.5, 0.15], [0.65, 0.85], [0.8, 0.2], [0.94, 0.8]].map(([a, b]) => [a! * width, 24 + b! * (height - 44)]);
      const fan = svg.append('g').attr('fill', 'none').selectAll('path').data(d3.range(0, 1.01, 0.1)).join('path')
        .attr('stroke', d3.interpolateRdYlBu(0.1)).attr('stroke-opacity', 0.3).attr('d', (b) => d3.line().curve(d3.curveBundle.beta(b))(pts));
      svg.append('path').attr('d', d3.line()(pts)).attr('fill', 'none').attr('stroke', '#ffffff30').attr('stroke-dasharray', '3 4');
      const main = svg.append('path').attr('fill', 'none').attr('stroke', '#ffd60a').attr('stroke-width', 3.5);
      svg.append('g').selectAll('circle').data(pts).join('circle').attr('r', 4).attr('fill', '#fff').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]);
      const label = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      fan.attr('stroke', (b) => d3.interpolateCool(b));
      function draw(beta: number): void {
        main.attr('d', d3.line().curve(d3.curveBundle.beta(beta))(pts));
        label.text(`curveBundle.beta(${beta.toFixed(2)})`);
      }
      if (stage.bar) { slider(stage.bar, 'beta', [0, 1, 0.01], 0.85, draw); draw(0.85); }
      else stage.own(d3.timer((t) => draw(0.5 + 0.5 * Math.sin(t / 900))));
    },
    { height: 340 },
  );

export default mount;
