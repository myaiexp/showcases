// Control flow: each, call, filter, merge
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
      const m = { t: 34, b: 28, l: 12, r: 12 };
      const random = d3.randomUniform.source(d3.randomLcg(31))(10, 100);
      const g = svg.append('g');
      const mean = svg.append('line').attr('stroke', '#fff').attr('stroke-dasharray', '4 3').attr('x1', m.l).attr('x2', width - m.r);
      const note = svg.append('text').attr('x', 10).attr('y', 18).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', stage.preview ? 10 : 12);
      const y = d3.scaleLinear([0, 100], [height - m.b, m.t]);

      // a reusable function for selection.call: any selection of rects can be styled by it
      const style = (sel: d3.Selection<SVGRectElement, number, SVGGElement, unknown>, fill: string): void => {
        sel.attr('fill', fill).attr('stroke', '#000').attr('stroke-opacity', 0.35);
      };

      function draw(): void {
        const n = 9 + Math.floor(random() / 20);
        const data = d3.range(n).map(() => random());
        const x = d3.scaleBand(d3.range(n), [m.l, width - m.r]).padding(0.15);
        const avg = d3.mean(data)!;
        const bars = g.selectAll<SVGRectElement, number>('rect').data(data);
        const merged = bars.enter().append('rect').attr('y', y(0)).attr('height', 0).merge(bars);
        bars.exit().remove();
        merged.call(style, '#5b7fa6')                                         // call: reuse a styling function
          .each(function (d, i) { d3.select(this).attr('x', x(i) ?? 0).attr('width', x.bandwidth()); }) // each: run code per node
          .transition().duration(600).attr('y', (d) => y(d)).attr('height', (d) => y(0) - y(d));
        const above = merged.filter((d) => d > avg);                           // filter: a sub-selection
        above.call(style, '#ffd60a');
        mean.transition().duration(600).attr('y1', y(avg)).attr('y2', y(avg));
        note.text(`${merged.size()} bars · ${above.size()} above the mean · empty? ${above.empty()}`);
      }
      draw();
      if (stage.bar) button(stage.bar, 'new data', draw);
      stage.every(1900, draw);
    },
    { height: 300 },
  );

export default mount;
