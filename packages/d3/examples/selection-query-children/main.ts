// Selecting: select, selectAll, selectChild, selectChildren
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select as pick } from '../../shared/controls.ts';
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
      const colors = d3.scaleOrdinal(d3.range(4), ['#4cc9f0', '#f72585', '#ffd60a', '#80ed99']);
      const tree = svg.append('g').attr('class', 'tree');
      const rowH = (height - 56) / 4;
      const rows = tree.selectAll('g.row').data(d3.range(4)).join('g').attr('class', 'row').attr('transform', (d) => `translate(10,${8 + d * rowH})`);
      rows.append('rect').attr('class', 'bar').attr('width', width - 20).attr('height', rowH - 6).attr('rx', 4).attr('fill', (d) => colors(d)).attr('fill-opacity', 0.15).attr('stroke', (d) => colors(d));
      const cellW = (width - 20) / 6;
      const cells = rows.selectAll('g.cell').data(d3.range(5)).join('g').attr('class', 'cell').attr('transform', (d) => `translate(${8 + d * cellW},6)`);
      cells.append('rect').attr('width', cellW - 10).attr('height', rowH - 18).attr('rx', 3);
      cells.append('circle').attr('cx', (cellW - 10) / 2).attr('cy', (rowH - 18) / 2).attr('r', Math.min(8, rowH / 4));
      const label = svg.append('text').attr('x', 10).attr('y', height - 12).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', stage.preview ? 10 : 13);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const queries: [string, () => d3.Selection<d3.BaseType, any, any, any>][] = [
        [`tree.selectAll("rect")`, () => tree.selectAll('rect')],
        [`tree.selectAll(".row")`, () => tree.selectAll('.row')],
        [`rows.select(".cell")  // first only`, () => rows.select('.cell')],
        [`rows.selectChild(".cell")`, () => rows.selectChild('.cell')],
        [`rows.selectChildren(".cell")`, () => rows.selectChildren('.cell')],
        [`cells.filter(":nth-child(odd)")`, () => cells.filter(':nth-child(odd)')],
        [`rows.filter((d) => d % 2).selectAll("circle")`, () => rows.filter((d) => d % 2 === 1).selectAll('circle')],
        [`tree.selectAll(".row:last-child .cell:last-child")`, () => tree.selectAll('.row:last-child .cell:last-child')],
      ];
      function run(i: number): void {
        const [text, find] = queries[i % queries.length]!;
        // dim every drawn shape, then bring the matches (and what they contain) back
        tree.selectAll('.cell rect').attr('fill', '#ffffff').attr('fill-opacity', 0.06);
        tree.selectAll('.cell circle').attr('fill', '#ffffff').attr('fill-opacity', 0.1);
        tree.selectAll('.row > rect').attr('fill-opacity', 0.05);
        const hit = find();
        hit.each(function () {
          const me = d3.select(this);
          me.selectAll('rect, circle').each(function () { d3.select(this).attr('fill', '#ffd60a').attr('fill-opacity', 0.85); });
          if ((this as Element).tagName === 'rect' || (this as Element).tagName === 'circle') me.attr('fill', '#ffd60a').attr('fill-opacity', 0.85);
        });
        label.text(`${text}  → ${hit.size()}`);
      }
      let at = 0;
      if (stage.bar) pick(stage.bar, 'query', queries.map((q) => q[0]), queries[0]![0], (v) => run((at = queries.findIndex((q) => q[0] === v))));
      run(0);
      stage.every(stage.preview ? 1300 : 2200, () => !stage.bar && run(++at));
    },
    { height: 360 },
  );

export default mount;
