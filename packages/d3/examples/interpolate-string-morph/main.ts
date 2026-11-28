// Two path strings with the same command layout, morphed by interpolateString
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
      const R = Math.min(width, height) * 0.34;
      const n = 12;
      // Three shapes with 12 points each, drawn through the same closed curve generator.
      const star = d3.range(n).map((i): [number, number] => [R * (i % 2 ? 0.45 : 1) * Math.sin((i * 2 * Math.PI) / n), -R * (i % 2 ? 0.45 : 1) * Math.cos((i * 2 * Math.PI) / n)]);
      const circle = d3.range(n).map((i): [number, number] => [R * 0.8 * Math.sin((i * 2 * Math.PI) / n), -R * 0.8 * Math.cos((i * 2 * Math.PI) / n)]);
      const heart = d3.range(n).map((i): [number, number] => {
        const a = (i * 2 * Math.PI) / n;
        return [R * 0.07 * 16 * Math.sin(a) ** 3, -R * 0.07 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
      });
      const line = d3.line().curve(d3.curveCardinalClosed.tension(0.2));
      const shapes = [star, circle, heart].map((p) => line(p)!);
      const names = ['star', 'circle', 'heart'];

      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2 + 6})`);
      const path = g.append('path').attr('fill', '#4cc9a0').attr('fill-opacity', 0.55).attr('stroke', '#4cc9a0').attr('stroke-width', 2);
      const label = svg.append('text').attr('x', 10).attr('y', 18).attr('fill', '#9db4d0').attr('font-family', 'ui-monospace, monospace').attr('font-size', stage.preview ? 10 : 13);
      svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#7b8ca3').attr('font-family', 'ui-monospace, monospace').attr('font-size', stage.preview ? 9 : 11).text('interpolateString(d0, d1)(t)');

      function show(u: number): void {
        const k = Math.min(shapes.length - 1, Math.floor(u));
        const k2 = (k + 1) % shapes.length;
        const t = u - k;
        path.attr('d', d3.interpolateString(shapes[k]!, shapes[k2]!)(t));
        label.text(`${names[k]} → ${names[k2]}  t = ${t.toFixed(2)}`);
      }
      if (stage.bar) {
        slider(stage.bar, 'shape (0-3)', [0, 2.99, 0.01], 0, show);
        show(0);
      } else {
        stage.own(d3.timer((ms) => show((Math.floor(ms / 1600) % 3) + d3.easeCubicInOut((ms / 1600) % 1))));
      }
    },
    { height: 420 },
  );

export default mount;
