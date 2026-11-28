// Radial line and radial area
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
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
      const R = Math.min(width, height) / 2 - 10;
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
      const r = d3.scaleLinear([-10, 30], [R * 0.25, R]);
      const a = d3.scaleLinear([0, 364], [0, 2 * Math.PI]);
      g.append('g').attr('fill', 'none').attr('stroke', '#ffffff25').selectAll('circle').data([0, 10, 20, 30]).join('circle').attr('r', (d) => r(d));
      g.append('g').selectAll('text').data([0, 10, 20, 30]).join('text').attr('y', (d) => -r(d)).attr('fill', '#9aa3b2').attr('font-size', 9).attr('dy', '-0.2em').attr('text-anchor', 'middle').text((d) => `${d}°`);
      const band = g.append('path').attr('fill', '#f72585').attr('fill-opacity', 0.35);
      const hi = g.append('path').attr('fill', 'none').attr('stroke', '#f72585').attr('stroke-width', 1.5);
      const lo = g.append('path').attr('fill', 'none').attr('stroke', '#4cc9f0').attr('stroke-width', 1.5);
      const mid = g.append('path').attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 2);
      const normal = d3.randomNormal.source(d3.randomLcg(77))(0, 1.6);
      let seed = 1;
      function draw(): void {
        const noise = d3.randomNormal.source(d3.randomLcg(seed++))(0, 1.6);
        const days = d3.range(365).map((i) => { const m = 12 + 12 * Math.sin(((i - 100) / 365) * 2 * Math.PI); return { i, lo: m - 5 + noise(), hi: m + 5 + noise() }; });
        const area = d3.areaRadial<{ i: number; lo: number; hi: number }>().angle((d) => a(d.i)).innerRadius((d) => r(d.lo)).outerRadius((d) => r(d.hi)).curve(d3.curveBasisClosed);
        band.transition().duration(900).attr('d', area(days));
        hi.attr('d', area.lineOuterRadius()(days));
        lo.attr('d', area.lineInnerRadius()(days));
        mid.attr('d', d3.lineRadial<{ i: number; lo: number; hi: number }>().angle((d) => a(d.i)).radius((d) => r((d.lo + d.hi) / 2)).curve(d3.curveBasisClosed)(days));
      }
      void normal;
      draw();
      if (stage.bar) button(stage.bar, 'new year', draw);
      stage.every(2400, draw);
    },
    { height: 440 },
  );

export default mount;
