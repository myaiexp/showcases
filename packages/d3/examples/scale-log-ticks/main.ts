// Log scale: base and ticks
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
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
      const m = 30;
      const x = d3.scaleLog([1, 100000], [m, width - m]);
      const mid = height / 2;
      const g = svg.append('g');
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');
      const bases = [10, 2, Math.E] as const;

      function draw(base: number, count: number): void {
        x.base(base).domain([1, 100000]).nice();
        const ticks = x.ticks(count);
        const format = x.tickFormat(count);
        const t = g.selectAll<SVGGElement, number>('g').data(ticks, (d) => d);
        const enter = t.enter().append('g').attr('opacity', 0);
        enter.append('line').attr('stroke', '#4cc9f0').attr('y1', -34).attr('y2', 34);
        enter.append('text').attr('y', 50).attr('text-anchor', 'middle').attr('fill', '#fff').attr('font-size', 11);
        enter.merge(t).transition().duration(500).attr('transform', (d) => `translate(${x(d)},${mid})`).attr('opacity', 1);
        enter.merge(t).select('text').text((d) => format(d));
        t.exit().remove();
        // the in-between ticks are shorter: those whose log is not a whole number
        g.selectAll<SVGLineElement, number>('line').attr('y1', (d) => (Number.isInteger(+(Math.log(d) / Math.log(base)).toFixed(6)) ? -34 : -12)).attr('y2', (d) => (Number.isInteger(+(Math.log(d) / Math.log(base)).toFixed(6)) ? 34 : 12));
        note.text(`scaleLog().base(${base === Math.E ? 'Math.E' : base}).ticks(${count}) → ${ticks.length} ticks`);
      }
      let base = 10;
      let count = 10;
      if (stage.bar) {
        select(stage.bar, 'base', ['10', '2', 'e'], '10', (v) => draw((base = v === 'e' ? Math.E : Number(v)), count));
        slider(stage.bar, 'count', [1, 30, 1], count, (v) => draw(base, (count = v)));
        draw(base, count);
      } else {
        draw(10, 5);
        stage.every(1900, (i) => draw(bases[i % 3] ?? 10, [5, 3, 6][i % 3] ?? 5));
      }
    },
    { height: 220 },
  );

export default mount;
