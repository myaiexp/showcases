// Two walks from one randomLcg seed match; Math.random never repeats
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
      const steps = preview ? 80 : 240;
      const rows = [
        { label: 'randomNormal.source(randomLcg(seed))', color: '#5eb0ff' },
        { label: 'randomNormal.source(randomLcg(seed)) again', color: '#ffd166' },
        { label: 'randomNormal() on Math.random', color: '#ef6f6c' },
      ];
      const band = height / rows.length;
      const x = d3.scaleLinear([0, steps - 1], [10, width - 10]);

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      const paths = rows.map((row, i) => {
        svg.append('text').attr('x', 10).attr('y', i * band + 13).attr('fill', row.color).attr('font-size', preview ? 9 : 12).text(row.label);
        return svg.append('path').attr('fill', 'none').attr('stroke', row.color).attr('stroke-width', 1.5);
      });

      // A walk is the running sum of normal steps; fcumsum adds them without float drift.
      const walk = (next: () => number): number[] => Array.from(d3.fcumsum(d3.range(steps), () => next()));
      function draw(seed: number): void {
        const walks = [
          walk(d3.randomNormal.source(d3.randomLcg(seed))()),
          walk(d3.randomNormal.source(d3.randomLcg(seed))()),
          walk(d3.randomNormal()),
        ];
        walks.forEach((w, i) => {
          const y = d3.scaleLinear(d3.extent([0, ...w]) as [number, number], [(i + 1) * band - 6, i * band + 20]);
          const line = d3.line<number>((_, j) => x(j), (v) => y(v));
          paths[i]?.transition().duration(500).attr('d', line(w));
        });
      }

      let seed = 0.5;
      draw(seed);
      // Same seed: the top two rows redraw identically, the bottom one changes every time.
      // Cards also pick a new seed every other step, and the top two still move together.
      stage.every(1800, (i) => draw(preview && i % 2 === 0 ? (seed = (seed * 7.31 + 0.17) % 1) : seed));
      if (stage.bar) slider(stage.bar, 'seed', [0, 0.99, 0.01], seed, (v) => draw((seed = v)));
      stage.root.append(svg.node()!);
    },
    { height: 380 },
  );

export default mount;
