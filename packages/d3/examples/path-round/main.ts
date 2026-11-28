// The same wavy line through d3.path and d3.pathRound(digits)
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
      const pts = d3.range(0, 1.0001, 1 / 160).map((t): [number, number] => [12 + t * (width - 24), height * 0.55 + Math.sin(t * 17) * height * 0.16 + Math.sin(t * 4.3) * height * 0.14]);
      const exact = d3.path();
      pts.forEach(([x, y], i) => (i ? exact.lineTo(x, y) : exact.moveTo(x, y)));
      const dExact = exact.toString();
      svg.append('path').attr('d', dExact).attr('fill', 'none').attr('stroke', '#566a85').attr('stroke-width', 5).attr('stroke-opacity', 0.6);
      const round = svg.append('path').attr('fill', 'none').attr('stroke', '#e9c46a').attr('stroke-width', 1.2);
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const sample = svg.append('foreignObject').attr('x', 8).attr('y', 24).attr('width', width - 16).attr('height', 40);
      const code = sample.append('xhtml:div').style('font', `${stage.preview ? 8 : 10}px ui-monospace, monospace`).style('color', '#9db4d0').style('overflow', 'hidden').style('height', '100%').style('word-break', 'break-all');

      function draw(digits: number): void {
        const p = d3.pathRound(digits);
        pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
        const d = p.toString();
        round.attr('d', d);
        label.text(`pathRound(${digits}) → ${d.length} chars (path(): ${dExact.length})`);
        code.text(d.slice(0, 120));
      }
      draw(3);
      if (stage.bar) slider(stage.bar, 'digits', [0, 6, 1], 3, draw);
      else stage.every(1200, (i) => draw([3, 0, 1, 6][i % 4]!));
    },
    { height: 360 },
  );

export default mount;
