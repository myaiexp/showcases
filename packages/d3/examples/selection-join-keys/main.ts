// Joining: key function against index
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
      const ids = d3.range(9);
      const color = d3.scaleOrdinal(ids, d3.schemeTableau10);
      const x = d3.scaleBand(ids.map(String), [24, width - 24]).paddingInner(0.1);
      const r = Math.min(x.bandwidth() / 2, height / 7);
      const rows = [
        { y: height * 0.3, title: 'data(data)  — joined by index', key: undefined as undefined | ((d: number) => string) },
        { y: height * 0.72, title: 'data(data, (d) => d)  — joined by key', key: (d: number) => String(d) },
      ];
      const random = d3.randomUniform.source(d3.randomLcg(6))(0, 1);
      const groups = rows.map((row) => {
        svg.append('text').attr('x', 10).attr('y', row.y - r - 12).attr('fill', '#9aa3b2').attr('font-size', 11).text(row.title);
        return svg.append('g');
      });
      function draw(data: number[]): void {
        rows.forEach((row, k) => {
          const slot = (_: number, i: number): number => (x(String(i)) ?? 0) + x.bandwidth() / 2;
          const merged = groups[k]!
            .selectAll<SVGGElement, number>('g')
            .data(data, row.key as never)
            .join((enter) => {
              const e = enter.append('g').attr('transform', (d, i) => `translate(${slot(d, i)},${row.y})`);
              e.append('circle').attr('r', r);
              e.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', '#111').attr('font-weight', 700);
              return e;
            });
          merged.transition().duration(800).attr('transform', (d, i) => `translate(${slot(d, i)},${row.y})`);
          merged.select('circle').transition().duration(800).attr('fill', (d) => color(d as number));
          merged.select('text').text((d) => d as number);
        });
      }
      const shuffle = (): void => draw(d3.shuffler(random)(ids.slice()));
      shuffle();
      if (stage.bar) button(stage.bar, 'shuffle', shuffle);
      stage.every(1800, shuffle);
    },
    { height: 260 },
  );

export default mount;
