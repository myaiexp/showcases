// randomBates(n) for growing n: the mean of n uniforms narrows into a bell curve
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
      const m = { top: 24, right: 12, bottom: 22, left: 12 };
      const x = d3.scaleLinear([0, 1], [m.left, width - m.right]);
      const y = d3.scaleLinear([0, 6.5], [height - m.bottom, m.top]); // density: Bates(20) peaks near 6.2
      const bin = d3.bin().domain([0, 1]).thresholds(preview ? 30 : 60);

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const bars = svg.append('g').attr('fill', '#7cc4ff');
      const curve = svg.append('path').attr('fill', 'none').attr('stroke', '#ffd166').attr('stroke-width', 2);
      svg.append('g').attr('transform', `translate(0,${height - m.bottom})`).call(d3.axisBottom(x).ticks(5));
      const label = svg.append('text').attr('x', m.left).attr('y', 15).attr('fill', 'currentColor').attr('font-size', preview ? 10 : 13);

      function draw(n: number): void {
        // randomBates(n) is the mean of n uniform samples: variance 1 / (12n), so it narrows as n grows.
        const sample = d3.randomBates.source(d3.randomLcg(n))(n);
        const bins = bin(Array.from({ length: 6000 }, sample));
        const k = bins.length / 6000; // count → density
        bars
          .selectAll('rect')
          .data(bins)
          .join('rect')
          .attr('x', (b) => x(b.x0 ?? 0) + 0.5)
          .attr('width', (b) => Math.max(0, x(b.x1 ?? 0) - x(b.x0 ?? 0) - 1))
          .attr('y', y(0))
          .attr('height', 0)
          .transition()
          .duration(600)
          .attr('y', (b) => y(b.length * k))
          .attr('height', (b) => y(0) - y(b.length * k));
        // The normal density with the same mean and variance, for comparison.
        const sigma = Math.sqrt(1 / (12 * n));
        const pdf = (t: number): number => Math.exp(-((t - 0.5) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
        curve
          .datum(d3.range(0, 1.0001, 0.005))
          .transition()
          .duration(600)
          .attr('d', d3.line<number>((t) => x(t), (t) => y(Math.min(6.5, pdf(t)))));
        label.text(preview ? `randomBates(${n})` : `randomBates(${n}): mean of ${n} uniform${n > 1 ? 's' : ''}; yellow is the normal curve`);
      }

      draw(1);
      if (stage.bar) slider(stage.bar, 'n', [1, 20, 1], 1, draw);
      else stage.every(1600, (i) => draw((i % 12) + 1));
      stage.root.append(svg.node()!);
    },
    { height: 400 },
  );

export default mount;
