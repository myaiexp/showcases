// Area: x0, x1 and the line outlines
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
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
      const cx = width / 2;
      const y = d3.scaleLinear([0, 1], [10, height - 10]);
      const ts = d3.range(0, 1.001, 0.01);
      const group = svg.append('g');
      const fill = group.append('path').attr('fill', 'url(#stem)');
      const grad = svg.append('defs').append('linearGradient').attr('id', 'stem').attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
      grad.append('stop').attr('offset', '0%').attr('stop-color', '#f72585');
      grad.append('stop').attr('offset', '100%').attr('stop-color', '#4cc9f0');
      const edge0 = group.append('path').attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 1.5);
      const edge1 = group.append('path').attr('fill', 'none').attr('stroke', '#ffd60a').attr('stroke-width', 1.5);
      svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#9aa3b2').attr('font-size', 11).text('area.x0 / area.x1 · lineX0 white · lineX1 gold');

      function draw(time: number): void {
        const sway = (t: number): number => cx + Math.sin(t * 6 - time * 2) * 40 * t;
        const girth = (t: number): number => 6 + 70 * Math.sin(Math.PI * Math.pow(t, 0.7)) * (0.7 + 0.3 * Math.sin(time + t * 8));
        const area = d3.area<number>().y((t) => y(t)).x0((t) => sway(t) - girth(t)).x1((t) => sway(t) + girth(t)).curve(d3.curveBasis);
        fill.attr('d', area(ts));
        edge0.attr('d', area.lineX0()(ts));
        edge1.attr('d', area.lineX1()(ts));
      }
      stage.own(d3.timer((t) => draw(t / 700)));
    },
    { height: 420 },
  );

export default mount;
