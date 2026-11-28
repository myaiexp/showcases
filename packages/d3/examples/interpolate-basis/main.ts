// A B-spline made by interpolating x and y control values separately
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const pts: [number, number][] = [[0.12, 0.7], [0.28, 0.2], [0.45, 0.8], [0.6, 0.25], [0.78, 0.75], [0.9, 0.3]].map(([x, y]) => [x! * width, y! * height]);
      const open = svg.append('path').attr('fill', 'none').attr('stroke', '#4c9be8').attr('stroke-width', 3);
      const closed = svg.append('path').attr('fill', '#4cc9a0').attr('fill-opacity', 0.12).attr('stroke', '#4cc9a0').attr('stroke-width', 2).attr('stroke-dasharray', '6 4');
      const poly = svg.append('path').attr('fill', 'none').attr('stroke', '#566a85').attr('stroke-dasharray', '2 3');
      const handles = svg.append('g').selectAll<SVGCircleElement, [number, number]>('circle').data(pts).join('circle').attr('r', stage.preview ? 5 : 8).attr('fill', '#e9c46a').attr('cursor', 'grab');
      svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#4c9be8').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace').text('interpolateBasis');
      svg.append('text').attr('x', 8).attr('y', 32).attr('fill', '#4cc9a0').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace').text('interpolateBasisClosed');

      function draw(): void {
        const bx = d3.interpolateBasis(pts.map((p) => p[0])), by = d3.interpolateBasis(pts.map((p) => p[1]));
        const cx = d3.interpolateBasisClosed(pts.map((p) => p[0])), cy = d3.interpolateBasisClosed(pts.map((p) => p[1]));
        const ts = d3.range(0, 1.0001, 0.01);
        const line = d3.line<number>();
        open.attr('d', line.x(bx).y(by)(ts));
        closed.attr('d', line.x(cx).y(cy)(ts));
        poly.attr('d', d3.line()(pts));
        handles.attr('cx', (d) => d[0]).attr('cy', (d) => d[1]);
      }
      draw();
      handles.call(
        d3.drag<SVGCircleElement, [number, number]>().on('drag', (event, d) => {
          d[0] = Math.max(0, Math.min(width, event.x));
          d[1] = Math.max(0, Math.min(height, event.y));
          draw();
        }),
      );
      // Cards have no pointer: the points drift on their own.
      if (stage.preview) stage.own(d3.timer((ms) => { pts.forEach((p, i) => { p[1] = (0.5 + 0.3 * Math.sin(ms / 900 + i * 1.3)) * height; }); draw(); }));
    },
    { height: 400 },
  );

export default mount;
