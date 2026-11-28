// Curve explorer
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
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
      const curves: Record<string, d3.CurveFactory> = {
        curveLinear: d3.curveLinear, curveBasis: d3.curveBasis, curveCardinal: d3.curveCardinal, curveCatmullRom: d3.curveCatmullRom,
        curveMonotoneX: d3.curveMonotoneX, curveNatural: d3.curveNatural, curveStep: d3.curveStep, curveStepAfter: d3.curveStepAfter, curveBumpX: d3.curveBumpX,
      };
      const names = Object.keys(curves);
      const pts: [number, number][] = [[0.08, 0.7], [0.24, 0.3], [0.4, 0.6], [0.55, 0.22], [0.7, 0.75], [0.85, 0.4]].map(([a, b]) => [a! * width, b! * (height - 30) + 22]);
      const path = svg.append('path').attr('fill', 'none').attr('stroke', '#4cc9f0').attr('stroke-width', 3);
      const poly = svg.append('path').attr('fill', 'none').attr('stroke', '#ffffff30').attr('stroke-dasharray', '3 4');
      const handles = svg.append('g').selectAll<SVGCircleElement, [number, number]>('circle').data(pts).join('circle').attr('r', 7).attr('fill', '#f72585').attr('stroke', '#fff').style('cursor', 'grab');
      const label = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      let name = names[0]!;
      function draw(): void {
        path.attr('d', d3.line().curve(curves[name]!)(pts));
        poly.attr('d', d3.line()(pts));
        handles.attr('cx', (d) => d[0]).attr('cy', (d) => d[1]);
        label.text(`line.curve(d3.${name})`);
      }
      handles.call(
        d3.drag<SVGCircleElement, [number, number]>().on('drag', (event, d) => {
          d[0] = Math.max(8, Math.min(width - 8, event.x));
          d[1] = Math.max(24, Math.min(height - 8, event.y));
          draw();
        }),
      );
      if (stage.bar) select(stage.bar, 'curve', names, name, (v) => { name = v; draw(); });
      draw();
      if (stage.preview) {
        stage.every(1500, (i) => { name = names[i % names.length]!; });
        stage.own(d3.timer((t) => { pts.forEach((p, k) => (p[1] = (0.2 + 0.55 * (0.5 + 0.5 * Math.sin(t / 900 + k * 1.7))) * (height - 30) + 22)); draw(); }));
      }
    },
    { height: 360 },
  );

export default mount;
