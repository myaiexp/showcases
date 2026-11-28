// pointRadial: a sunflower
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
      const n = stage.preview ? 420 : 900;
      const R = Math.min(width, height) / 2 - 8;
      const radius = d3.scaleSqrt([0, n], [0, R]);
      const color = d3.scaleSequential(d3.interpolateYlOrBr).domain([n, -n * 0.3]);
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
      const seeds = g.selectAll('circle').data(d3.range(n)).join('circle').attr('fill', (i) => color(i));
      const label = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      let angle = 137.508;
      function draw(turn: number): void {
        seeds.attr('r', (i) => 0.8 + (3.2 * radius(i)) / R).each(function (i) {
          const [px, py] = d3.pointRadial(((i * angle * Math.PI) / 180) + turn, radius(i));
          d3.select(this).attr('cx', px).attr('cy', py);
        });
        label.text(`pointRadial(i × ${angle.toFixed(3)}°, sqrt scale)`);
      }
      if (stage.bar) slider(stage.bar, 'angle (°)', [130, 145, 0.001], angle, (v) => { angle = v; });
      stage.own(d3.timer((t) => draw(t / 8000)));
    },
    { height: 440 },
  );

export default mount;
