// Arrivals with randomExponential gaps; counts per second match randomPoisson
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const stripH = Math.round(height * 0.32);
      const windowS = 8; // seconds of arrivals shown on the strip
      let rate = 4; // arrivals per second

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const fs = preview ? 9 : 12;
      svg.append('text').attr('x', 8).attr('y', 13).attr('fill', 'currentColor').attr('font-size', fs).text('arrivals: gaps from randomExponential(λ)');
      const ticks = svg.append('g').attr('stroke', '#7cc4ff').attr('stroke-width', 2);
      const x = d3.scaleLinear([-windowS, 0], [8, width - 8]);
      const legend = svg.append('text').attr('x', 8).attr('y', stripH + 22).attr('fill', 'currentColor').attr('font-size', fs);
      const bars = svg.append('g');
      const marks = svg.append('g').attr('fill', '#ffd166');

      // Counts per one-second window; and as many randomPoisson(λ) draws to compare with.
      const cx = d3.scaleBand(d3.range(15), [8, width - 8]).padding(0.15);
      const cy = d3.scaleLinear([0, 0.3], [height - 6, stripH + 32]);
      let counts: number[] = [];
      let expected: number[] = [];

      let arrivals: number[] = [];
      let gap = d3.randomExponential(rate);
      let poisson = d3.randomPoisson(rate);
      let nextAt = gap();
      let inWindow = 0;
      let windowEnd = 1;

      function setRate(r: number): void {
        rate = r;
        gap = d3.randomExponential(rate);
        poisson = d3.randomPoisson(rate);
        counts = [];
        expected = [];
      }

      stage.own(
        d3.timer((elapsed) => {
          const now = elapsed / 1000;
          while (nextAt <= now) {
            arrivals.push(nextAt);
            inWindow += nextAt < windowEnd ? 1 : 0;
            nextAt += gap(); // the waiting time to the next arrival
          }
          if (now >= windowEnd) {
            counts.push(inWindow);
            expected.push(poisson());
            inWindow = 0;
            windowEnd += 1;
          }
          arrivals = arrivals.filter((t) => t > now - windowS);
          ticks
            .selectAll('line')
            .data(arrivals)
            .join('line')
            .attr('x1', (t) => x(t - now))
            .attr('x2', (t) => x(t - now))
            .attr('y1', 20)
            .attr('y2', stripH);

          const freq = (xs: number[]) => d3.range(15).map((k) => xs.filter((c) => c === k).length / (xs.length || 1));
          bars
            .selectAll('rect')
            .data(freq(counts))
            .join('rect')
            .attr('fill', '#7cc4ff')
            .attr('x', (_, k) => cx(k) ?? 0)
            .attr('width', cx.bandwidth())
            .attr('y', (f) => cy(f))
            .attr('height', (f) => cy(0) - cy(f));
          marks
            .selectAll('rect')
            .data(freq(expected))
            .join('rect')
            .attr('x', (_, k) => cx(k) ?? 0)
            .attr('width', cx.bandwidth())
            .attr('y', (f) => cy(f) - 1.5)
            .attr('height', 3);
          legend.text(preview ? `counts per second vs randomPoisson(${rate})` : `λ = ${rate}/s · ${counts.length} seconds counted · blue: counts per second, yellow: randomPoisson(λ)`);
        }),
      );
      if (stage.bar) slider(stage.bar, 'λ per second', [1, 10, 1], rate, setRate);
      stage.root.append(svg.node()!);
    },
    { height: 380 },
  );

export default mount;
