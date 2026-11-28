// d3.timeout and d3.interval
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
      const rows = [
        { name: 'd3.interval(pulse, 500)', color: '#4cc9f0', y: height * 0.2 },
        { name: 'd3.interval(pulse, 800)', color: '#ffd60a', y: height * 0.4 },
        { name: 'd3.timeout chain: 300 → 700 → 300 …', color: '#f72585', y: height * 0.6 },
        { name: 'd3.interval(pulse, 500, t0 + 250)', color: '#80ed99', y: height * 0.8 },
      ];
      const g = svg.selectAll('g').data(rows).join('g').attr('transform', (d) => `translate(0,${d.y})`);
      g.append('text').attr('x', 12).attr('y', -16).attr('fill', '#9aa3b2').attr('font-size', stage.preview ? 8 : 11).text((d) => d.name);
      g.append('line').attr('x1', 12).attr('x2', width - 12).attr('stroke', '#ffffff20');
      const trail = g.append('g');
      const head = g.append('circle').attr('r', 9).attr('cx', 12).attr('fill', (d) => d.color).attr('fill-opacity', 0.3);
      let speeds = 0;
      const x = (n: number): number => 12 + (n * 26) % (width - 24);
      const pulse = (i: number) => {
        let n = 0;
        return (): void => {
          n++;
          const row = g.filter((_, k) => k === i);
          row.select('g').append('circle').attr('r', 6).attr('cx', x(n)).attr('fill', rows[i]!.color);
          head.filter((_, k) => k === i).attr('cx', x(n)).attr('fill-opacity', 1).transition().duration(300).attr('fill-opacity', 0.3);
          if ((n * 26) % (width - 24) < 26) row.select('g').selectAll('circle').remove();
        };
      };
      const t0 = d3.now();
      stage.own(d3.interval(pulse(0), 500));
      stage.own(d3.interval(pulse(1), 800));
      const third = pulse(2);
      const chain = (n: number): void => { stage.own(d3.timeout(() => { third(); chain(n + 1); }, n % 2 ? 700 : 300)); };
      chain(0);
      stage.own(d3.interval(pulse(3), 500, t0 + 250));
      void trail; void speeds;
    },
    { height: 300 },
  );

export default mount;
