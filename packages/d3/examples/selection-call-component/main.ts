// call: a reusable chart function
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

type G = d3.Selection<SVGGElement, unknown, null, undefined>;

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
      const cols = stage.preview ? 2 : 2;
      const rows = 2;
      const cw = (width - 24) / cols;
      const ch = (height - 12) / rows;
      const walk = d3.randomNormal.source(d3.randomLcg(77))(0, 1);

      // the component: draws a titled sparkline into whatever group it is called on
      function sparkline(group: G, title: string, values: number[], color: string): void {
        const x = d3.scaleLinear([0, values.length - 1], [0, cw - 20]);
        const y = d3.scaleLinear(d3.extent(values) as [number, number], [ch - 34, 6]);
        const area = d3.area<number>().x((_, i) => x(i)).y0(ch - 34).y1((d) => y(d)).curve(d3.curveBasis);
        const line = d3.line<number>().x((_, i) => x(i)).y((d) => y(d)).curve(d3.curveBasis);
        group.selectAll('text.title').data([title]).join('text').attr('class', 'title').attr('y', 14).attr('fill', '#e8e8e8').attr('font-size', 11).text((d) => d);
        group.selectAll('path.area').data([values]).join('path').attr('class', 'area').attr('transform', 'translate(0,20)').attr('fill', color).attr('fill-opacity', 0.2).transition().duration(700).attr('d', (d) => area(d));
        group.selectAll('path.line').data([values]).join('path').attr('class', 'line').attr('transform', 'translate(0,20)').attr('fill', 'none').attr('stroke', color).attr('stroke-width', 2).transition().duration(700).attr('d', (d) => line(d));
      }
      const specs: [string, string][] = [['Requests', '#4cc9f0'], ['Errors', '#f72585'], ['Latency', '#ffd60a'], ['Memory', '#80ed99']];
      const groups = svg.selectAll('g.spark').data(specs).join('g').attr('class', 'spark').attr('transform', (_, i) => `translate(${12 + (i % cols) * cw},${6 + Math.floor(i / cols) * ch})`);
      const redraw = (): void => {
        groups.each(function (d) {
          const values = d3.cumsum(d3.range(30).map(() => walk()));
          d3.select(this as SVGGElement).call(sparkline as never, d[0], values, d[1]);
        });
      };
      redraw();
      if (stage.bar) button(stage.bar, 'call again', redraw);
      stage.every(2000, redraw);
    },
    { height: 340 },
  );

export default mount;
