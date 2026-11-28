// curveCardinal.tension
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
      const half = width / 2;
      const hex: [number, number][] = d3.range(7).map((i) => { const a = (i / 7) * 2 * Math.PI - Math.PI / 2; const r = i % 2 ? 0.55 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });
      const R = Math.min(half / 2 - 14, height / 2 - 30);
      const panels = [
        { name: 'curveCardinal', factory: d3.curveCardinal, cx: half / 2, closed: false },
        { name: 'curveCardinalClosed', factory: d3.curveCardinalClosed, cx: half * 1.5, closed: true },
      ];
      const g = svg.selectAll('g').data(panels).join('g').attr('transform', (d) => `translate(${d.cx},${height / 2 + 8})`);
      g.append('text').attr('y', -R - 12).attr('text-anchor', 'middle').attr('fill', '#9aa3b2').attr('font-size', stage.preview ? 8 : 11).text((d) => d.name);
      const paths = g.append('path').attr('fill', 'none').attr('stroke', (d) => (d.closed ? '#f72585' : '#4cc9f0')).attr('stroke-width', 3);
      g.selectAll('circle').data((d) => hex.map((p) => ({ p, d }))).join('circle').attr('r', 3).attr('fill', '#fff').attr('cx', (x) => x.p[0] * R).attr('cy', (x) => x.p[1] * R);
      const label = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      function draw(tension: number): void {
        paths.attr('d', (d) => d3.line<[number, number]>().x((p) => p[0] * R).y((p) => p[1] * R).curve((d.factory as d3.CurveCardinalFactory).tension(tension))(hex));
        label.text(`curveCardinal.tension(${tension.toFixed(2)})`);
      }
      if (stage.bar) { slider(stage.bar, 'tension', [-1, 1, 0.01], 0, draw); draw(0); }
      else stage.own(d3.timer((t) => draw(Math.sin(t / 1000))));
    },
    { height: 340 },
  );

export default mount;
