// Diverging interpolators and schemes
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
      const ramps: [string, (t: number) => string, readonly (readonly string[])[]][] = [
        ['BrBG', d3.interpolateBrBG, d3.schemeBrBG], ['PRGn', d3.interpolatePRGn, d3.schemePRGn], ['PiYG', d3.interpolatePiYG, d3.schemePiYG],
        ['PuOr', d3.interpolatePuOr, d3.schemePuOr], ['RdBu', d3.interpolateRdBu, d3.schemeRdBu], ['RdGy', d3.interpolateRdGy, d3.schemeRdGy],
        ['RdYlBu', d3.interpolateRdYlBu, d3.schemeRdYlBu], ['RdYlGn', d3.interpolateRdYlGn, d3.schemeRdYlGn], ['Spectral', d3.interpolateSpectral, d3.schemeSpectral],
      ];
      const rows = stage.preview ? 6 : 9;
      const rh = (height - 8) / rows;
      const x = d3.scaleLinear([0, 1], [74, width - 10]);
      const g = svg.selectAll('g').data(ramps.slice(0, rows)).join('g').attr('transform', (_, i) => `translate(0,${6 + i * rh})`);
      g.append('text').attr('x', 8).attr('y', rh * 0.5).attr('dy', '0.3em').attr('font-size', 10).attr('fill', 'currentColor').text((d) => d[0]);
      g.each(function (d) {
        const n = 90;
        const sel = d3.select(this);
        sel.append('g').selectAll('rect').data(d3.range(n)).join('rect').attr('x', (i) => x(i / n)).attr('width', x(1 / n) - x(0) + 0.5).attr('height', rh * 0.5).attr('fill', (i) => d[1](i / (n - 1)));
        sel.append('g').attr('class', 'scheme').attr('transform', `translate(0,${rh * 0.5 + 1})`);
      });
      function draw(k: number): void {
        g.each(function (d) {
          const scheme = d[2][k] ?? [];
          const w = (x(1) - x(0)) / Math.max(1, scheme.length);
          d3.select(this).select('.scheme').selectAll('rect').data(scheme).join('rect').attr('x', (_, i) => x(0) + i * w).attr('width', w - 1).attr('height', rh * 0.36).attr('fill', (c) => c);
        });
      }
      if (stage.bar) slider(stage.bar, 'scheme classes', [3, 11, 1], 7, draw);
      draw(7);
      stage.every(900, (i) => stage.preview && draw(3 + (i % 9)));
    },
    { height: 440 },
  );

export default mount;
