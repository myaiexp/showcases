// A scheme[k] against its interpolator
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
      const rand = d3.randomUniform.source(d3.randomLcg(4))(5, 100);
      const data = d3.range(24).map(() => rand());
      const x = d3.scaleBand(d3.range(data.length), [10, width - 10]).padding(0.12);
      const sets = { Blues: [d3.schemeBlues, d3.interpolateBlues], YlOrRd: [d3.schemeYlOrRd, d3.interpolateYlOrRd] } as const;
      const half = (height - 40) / 2;
      const y = d3.scaleLinear([0, 100], [half - 8, 8]);
      const tops = [28, 28 + half + 14];
      const bars = [0, 1].map((p) => svg.append('g').attr('transform', `translate(0,${tops[p]})`).selectAll('rect').data(data).join('rect').attr('x', (_, i) => x(i)!).attr('width', x.bandwidth()).attr('y', (d) => y(d)).attr('height', (d) => y(0) - y(d)));
      const notes = [0, 1].map((p) => svg.append('text').attr('x', 10).attr('y', tops[p]! - 8).attr('fill', '#9aa3b2').attr('font-size', 11).text(''));

      function draw(name: keyof typeof sets, k: number): void {
        const [scheme, interp] = sets[name];
        // discrete: the scheme's own k colours binned by value; continuous: the ramp sampled k times
        const discrete = d3.scaleQuantize<string>([0, 100], scheme[k] ?? scheme[9]!);
        const sampled = d3.scaleQuantize<string>([0, 100], d3.quantize(interp, k));
        bars[0]!.transition().duration(400).attr('fill', (d) => discrete(d));
        bars[1]!.transition().duration(400).attr('fill', (d) => sampled(d));
        notes[0]!.text(`scheme${name}[${k}] (hand-tuned)`);
        notes[1]!.text(`d3.quantize(interpolate${name}, ${k}) (sampled)`);
      }
      let name: keyof typeof sets = 'Blues';
      let k = 5;
      if (stage.bar) {
        select(stage.bar, 'ramp', ['Blues', 'YlOrRd'] as const, name, (v) => draw((name = v), k));
        slider(stage.bar, 'k', [3, 9, 1], k, (v) => draw(name, (k = v)));
        draw(name, k);
      } else {
        draw(name, k);
        stage.every(1400, (i) => draw(i % 8 < 4 ? 'Blues' : 'YlOrRd', 3 + (i % 7)));
      }
    },
    { height: 380 },
  );

export default mount;
