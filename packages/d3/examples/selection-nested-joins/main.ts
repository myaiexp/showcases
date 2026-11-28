// Nested joins: rows into cells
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
      const rows = stage.preview ? 8 : 12;
      const cols = stage.preview ? 18 : 28;
      const cell = Math.min((width - 16) / cols, (height - 16) / rows);
      const ox = (width - cell * cols) / 2;
      const oy = (height - cell * rows) / 2;
      const color = d3.scaleSequential(d3.interpolateSpectral).domain([1, -1]);
      const field = (phase: number): number[][] =>
        d3.range(rows).map((r) => d3.range(cols).map((c) => Math.sin(c / 3 + phase) * Math.cos(r / 2 - phase * 0.7)));
      const g = svg.append('g').attr('transform', `translate(${ox},${oy})`);

      function draw(matrix: number[][], first: boolean): void {
        g.selectAll<SVGGElement, number[]>('g.row')
          .data(matrix)                                   // one group per row
          .join('g')
          .attr('class', 'row')
          .attr('transform', (_, i) => `translate(0,${i * cell})`)
          .selectAll<SVGRectElement, number>('rect')
          .data((d) => d)                                 // the row's own array is the cell data
          .join('rect')
          .attr('x', (_, i) => i * cell)
          .attr('width', cell - 1)
          .attr('height', cell - 1)
          .attr('rx', 2)
          .transition()
          .delay((_, i) => (first ? i * 18 : 0))
          .duration(first ? 500 : 900)
          .attr('fill', (d) => color(d));
      }
      draw(field(0), true);
      stage.own(d3.timer((t) => { if (t > 1200) draw(field(t / 1800), false); }));
    },
    { height: 400 },
  );

export default mount;
