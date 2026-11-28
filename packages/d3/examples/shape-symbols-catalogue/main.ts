// Symbols: fill and stroke sets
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
      const rows = [
        { title: 'symbolsFill', types: d3.symbolsFill, fill: true },
        { title: 'symbolsStroke', types: d3.symbolsStroke, fill: false },
      ];
      const color = d3.scaleSequential(d3.interpolateTurbo).domain([-3, 9]);
      const x = d3.scaleBand(d3.range(10), [14, width - 14]);
      const names = new Map<d3.SymbolType, string>([[d3.symbolCircle, 'circle'], [d3.symbolCross, 'cross'], [d3.symbolDiamond, 'diamond'], [d3.symbolSquare, 'square'], [d3.symbolStar, 'star'], [d3.symbolTriangle, 'triangle'], [d3.symbolWye, 'wye'], [d3.symbolAsterisk, 'asterisk'], [d3.symbolPlus, 'plus'], [d3.symbolTimes, 'times'], [d3.symbolDiamond2, 'diamond2'], [d3.symbolSquare2, 'square2'], [d3.symbolTriangle2, 'triangle2']]);
      const g = svg.selectAll('g.row').data(rows).join('g').attr('class', 'row').attr('transform', (_, i) => `translate(0,${i * (height / 2)})`);
      g.append('text').attr('x', 10).attr('y', 16).attr('fill', '#9aa3b2').attr('font-size', 11).text((d) => d.title);
      const marks = g.selectAll('g.mark').data((d) => d.types.map((t) => ({ t, fill: d.fill }))).join('g').attr('class', 'mark').attr('transform', (_, i) => `translate(${(x(i) ?? 0) + x.bandwidth() / 2},${height / 4})`);
      marks.append('path').attr('fill', (d, i) => (d.fill ? color(i) : 'none')).attr('stroke', (d, i) => (d.fill ? 'none' : color(i))).attr('stroke-width', 2);
      marks.append('text').attr('y', height / 4 - 18).attr('text-anchor', 'middle').attr('fill', 'currentColor').attr('font-size', stage.preview ? 6 : 10).text((d) => names.get(d.t) ?? '');
      function draw(size: number): void {
        marks.select('path').attr('d', (d) => d3.symbol(d.t, size)());
      }
      if (stage.bar) { slider(stage.bar, 'size', [20, 900, 10], 300, draw); draw(300); }
      else stage.own(d3.timer((t) => draw(150 + 120 * (1 + Math.sin(t / 700)))));
    },
    { height: 300 },
  );

export default mount;
