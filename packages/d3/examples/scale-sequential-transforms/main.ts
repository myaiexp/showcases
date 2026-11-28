// Sequential scale: log, sqrt and quantile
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
      const n = 24;
      const normal = d3.randomNormal.source(d3.randomLcg(21))(0, 1);
      // lognormal values over a smooth field: most cells small, a few huge
      const noise = d3.range(n * n).map((i) => Math.exp(1.4 * normal() + 2.2 * Math.sin(((i % n) / n) * 5) * Math.cos((Math.floor(i / n) / n) * 4)));
      const extent = d3.extent(noise) as [number, number];
      const lo = Math.max(extent[0], 1e-3);
      const panels = [
        { name: 'scaleSequential', scale: d3.scaleSequential(extent, d3.interpolateMagma) as d3.ScaleSequential<string> },
        { name: 'scaleSequentialSqrt', scale: d3.scaleSequentialSqrt(extent, d3.interpolateMagma) as d3.ScaleSequential<string> },
        { name: 'scaleSequentialLog', scale: d3.scaleSequentialLog([lo, extent[1]], d3.interpolateMagma) as d3.ScaleSequential<string> },
        { name: 'scaleSequentialQuantile', scale: d3.scaleSequentialQuantile(noise, d3.interpolateMagma) as unknown as d3.ScaleSequential<string> },
      ];
      const cols = 2;
      const rows = 2;
      const cw = width / cols;
      const ch = (height - 4) / rows;
      const cell = Math.min((cw - 14) / n, (ch - 22) / n);
      const gs = svg.selectAll('g').data(panels).join('g').attr('transform', (_, i) => `translate(${(i % cols) * cw + 8},${Math.floor(i / cols) * ch + 4})`);
      gs.append('text').attr('y', 11).attr('fill', '#9aa3b2').attr('font-size', stage.preview ? 8 : 11).text((d) => d.name);
      gs.each(function (p) {
        d3.select(this).append('g').attr('transform', 'translate(0,16)').selectAll('rect').data(noise).join('rect')
          .attr('x', (_, i) => (i % n) * cell).attr('y', (_, i) => Math.floor(i / n) * cell).attr('width', cell + 0.4).attr('height', cell + 0.4)
          .attr('fill', (d) => p.scale(d)).attr('opacity', 0).transition().delay((_, i) => (i % n) * 12 + Math.floor(i / n) * 12).duration(400).attr('opacity', 1);
      });
    },
    { height: 460 },
  );

export default mount;
