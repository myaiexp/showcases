// Linear scale: unknown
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
      const m = { t: 28, r: 10, b: 22, l: 10 };
      const random = d3.randomUniform.source(d3.randomLcg(11))(0, 100);
      const x = d3.scaleBand(d3.range(18), [m.l, width - m.r]).padding(0.2);
      const y = d3.scaleLinear([0, 100], [height - m.b, m.t]);
      // unknown: what the scale answers for a value it cannot place
      const color = d3.scaleLinear<string>([0, 100], ['#3a0ca3', '#4cc9f0']).unknown('#666');
      const hatch = svg.append('defs').append('pattern').attr('id', 'hatch').attr('width', 6).attr('height', 6).attr('patternUnits', 'userSpaceOnUse').attr('patternTransform', 'rotate(45)');
      hatch.append('rect').attr('width', 6).attr('height', 6).attr('fill', '#333');
      hatch.append('rect').attr('width', 2).attr('height', 6).attr('fill', '#888');
      svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('hatched: NaN, null or undefined → unknown');
      const bars = svg.append('g');

      function draw(): void {
        const data = d3.range(18).map((): number | null | undefined => {
          const r = random();
          return r < 18 ? null : r < 30 ? undefined : r < 40 ? NaN : random();
        });
        bars.selectAll<SVGRectElement, number | null | undefined>('rect').data(data).join('rect').attr('x', (_, i) => x(i) ?? 0).attr('width', x.bandwidth())
          .transition().duration(600).attr('y', (d) => (d == null || Number.isNaN(d) ? y(100) : y(d)))
          .attr('height', (d) => (d == null || Number.isNaN(d) ? y(0) - y(100) : y(0) - y(d)))
          .attr('fill', (d) => (d == null || Number.isNaN(d) ? 'url(#hatch)' : (color(d) as string)));
      }
      draw();
      if (stage.bar) button(stage.bar, 'new data', draw);
      else stage.every(2000, draw);
    },
    { height: 300 },
  );

export default mount;
