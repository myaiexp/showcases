// Twelve d3-random distributions, each filling its own histogram as samples arrive
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      // Every generator draws from one seeded source, so a reload replays the same samples.
      const lcg = d3.randomLcg(42);
      const dists: { name: string; next: () => number; domain: [number, number] }[] = [
        { name: 'randomUniform(0, 1)', next: d3.randomUniform.source(lcg)(0, 1), domain: [0, 1] },
        { name: 'randomInt(0, 10)', next: d3.randomInt.source(lcg)(0, 10), domain: [0, 10] },
        { name: 'randomNormal(0, 1)', next: d3.randomNormal.source(lcg)(0, 1), domain: [-4, 4] },
        { name: 'randomLogNormal(0, 0.5)', next: d3.randomLogNormal.source(lcg)(0, 0.5), domain: [0, 5] },
        { name: 'randomBates(4)', next: d3.randomBates.source(lcg)(4), domain: [0, 1] },
        { name: 'randomIrwinHall(4)', next: d3.randomIrwinHall.source(lcg)(4), domain: [0, 4] },
        { name: 'randomExponential(1)', next: d3.randomExponential.source(lcg)(1), domain: [0, 6] },
        { name: 'randomPareto(3)', next: d3.randomPareto.source(lcg)(3), domain: [1, 4] },
        { name: 'randomGamma(2, 1)', next: d3.randomGamma.source(lcg)(2, 1), domain: [0, 10] },
        { name: 'randomBeta(2, 5)', next: d3.randomBeta.source(lcg)(2, 5), domain: [0, 1] },
        { name: 'randomWeibull(1.5)', next: d3.randomWeibull.source(lcg)(1.5), domain: [0, 3] },
        { name: 'randomPoisson(4)', next: d3.randomPoisson.source(lcg)(4), domain: [0, 14] },
      ];
      const shown = preview ? dists.filter((_, i) => [0, 2, 6, 9].includes(i)) : dists;

      const cols = preview ? 2 : 4;
      const cw = width / cols;
      const ch = height / Math.ceil(shown.length / cols);
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const color = d3.scaleSequential([0, shown.length], d3.interpolateCool);

      const panels = shown.map((dist, i) => {
        const g = svg.append('g').attr('transform', `translate(${(i % cols) * cw},${Math.floor(i / cols) * ch})`);
        const x = d3.scaleLinear(dist.domain, [10, cw - 10]);
        // bin() groups the samples; its thresholds come from the x scale's own ticks.
        const bin = d3.bin().domain(dist.domain).thresholds(x.ticks(preview ? 16 : 28));
        g.append('text').attr('x', 10).attr('y', 14).attr('fill', 'currentColor').attr('font-size', preview ? 9 : 11).text(dist.name);
        const bars = g.append('g');
        g.append('line').attr('x1', 10).attr('x2', cw - 10).attr('y1', ch - 6).attr('y2', ch - 6).attr('stroke', 'currentColor').attr('opacity', 0.4);
        return { dist, x, bin, bars, samples: [] as number[], fill: color(i) };
      });

      function draw(): void {
        for (const p of panels) {
          const bins = p.bin(p.samples);
          const y = d3.scaleLinear([0, d3.max(bins, (b) => b.length) || 1], [ch - 6, 22]);
          p.bars
            .selectAll('rect')
            .data(bins)
            .join('rect')
            .attr('fill', p.fill)
            .attr('x', (b) => p.x(b.x0 ?? 0) + 0.5)
            .attr('width', (b) => Math.max(0, p.x(b.x1 ?? 0) - p.x(b.x0 ?? 0) - 1))
            .attr('y', (b) => y(b.length))
            .attr('height', (b) => y(0) - y(b.length));
        }
      }

      // Each tick draws a handful of samples from every generator; the shapes emerge.
      const target = preview ? 1500 : 6000;
      stage.own(
        d3.interval(() => {
          for (const p of panels) {
            if (p.samples.length >= target) p.samples = [];
            for (let k = 0; k < 40; k++) p.samples.push(p.dist.next());
          }
          draw();
        }, 50),
      );
      if (stage.bar) button(stage.bar, 'clear', () => panels.forEach((p) => (p.samples = [])));
      stage.root.append(svg.node()!);
    },
    { height: 460 },
  );

export default mount;
