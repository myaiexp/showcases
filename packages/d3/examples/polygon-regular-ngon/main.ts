// Inscribed regular n-gons: polygonArea → π, polygonLength → 2π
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
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const R = Math.min(width * 0.4, height * 0.38);
      const cx = stage.preview ? width * 0.3 : width * 0.32, cy = height / 2 + 6;
      svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', R).attr('fill', 'none').attr('stroke', '#566a85').attr('stroke-dasharray', '4 4');
      const poly = svg.append('path').attr('fill', '#4cc9a0').attr('fill-opacity', 0.3).attr('stroke', '#4cc9a0').attr('stroke-width', 2).attr('stroke-linejoin', 'round');
      const verts = svg.append('g').attr('fill', '#e9c46a');
      const x0 = cx + R + 24;
      const fs = stage.preview ? 10 : 14;
      const t = svg.append('g').attr('font-family', 'ui-monospace, monospace').attr('font-size', fs).attr('fill', '#e8eef7');
      const lines = [0, 1, 2, 3, 4].map((i) => t.append('text').attr('x', x0).attr('y', cy - 2 * fs * 1.6 + i * fs * 1.6));
      let n = 3;

      function draw(): void {
        const pts = d3.range(n).map((i): [number, number] => [cx + R * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2), cy + R * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2)]);
        poly.attr('d', `M${pts.join('L')}Z`);
        verts.selectAll('circle').data(pts).join('circle').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('r', 2.5);
        const area = Math.abs(d3.polygonArea(pts)) / (R * R), len = d3.polygonLength(pts) / R;
        
        lines[0]!.text(`n = ${n}`).attr('fill', '#e9c46a');
        lines[1]!.text(`area  ${area.toFixed(4)}`);
        lines[2]!.text(`π     ${Math.PI.toFixed(4)}`).attr('fill', '#7d8da3');
        lines[3]!.text(`perim ${len.toFixed(4)}`);
        lines[4]!.text(`2π    ${(2 * Math.PI).toFixed(4)}`).attr('fill', '#7d8da3');
      }
      draw();
      if (stage.bar) slider(stage.bar, 'sides n', [3, 60, 1], n, (v) => ((n = v), draw()));
      else stage.every(500, (i) => ((n = 3 + (i % 22)), draw()));
    },
    { height: 400 },
  );

export default mount;
