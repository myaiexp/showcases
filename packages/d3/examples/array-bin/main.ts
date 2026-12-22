// One sample, six threshold rules: the bars rebin and slide
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

type Thresholds = number | number[] | d3.ThresholdCountGenerator<number>;
/** What each rule hands to bin.thresholds(). */
const RULES = {
  count: (count) => count,
  ticks: (count, x) => x.ticks(count),
  thresholdSturges: () => d3.thresholdSturges,
  thresholdScott: () => (v) => d3.thresholdScott(v, 0, 8),
  thresholdFreedmanDiaconis: () => (v) => d3.thresholdFreedmanDiaconis(v, 0, 8),
  explicit: () => [0.5, 1, 1.5, 2, 3, 5],
} satisfies Record<string, (count: number, x: d3.ScaleLinear<number, number>) => Thresholds>;
type Rule = keyof typeof RULES;
const rules = Object.keys(RULES) as Rule[];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const m = { t: 26, r: 10, b: 26, l: 34 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const rnd = d3.randomLogNormal.source(d3.randomLcg(12))(0.6, 0.5);
      const data = d3.range(stage.preview ? 500 : 1500).map(() => rnd());
      const x = d3.scaleLinear([0, 8], [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
      const gx = svg.append('g').attr('transform', `translate(0,${height - m.b})`);
      const gy = svg.append('g').attr('transform', `translate(${m.l},0)`);
      const bars = svg.append('g').attr('fill', '#4c9be8');
      const label = svg.append('text').attr('x', m.l).attr('y', 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let rule: Rule = 'thresholdSturges', count = 20;

      function draw(): void {
        const bin = d3.bin().domain([0, 8]);
        const t: Thresholds = RULES[rule](count, x);
        const bins = bin.thresholds(t as number)(data);
        // Bar height is density (count / width) so unequal bins stay comparable.
        const dens = (b: d3.Bin<number, number>): number => b.length / ((b.x1! - b.x0!) * data.length);
        y.domain([0, d3.max(bins, dens)!]).nice();
        gx.call(d3.axisBottom(x).ticks(8).tickSizeOuter(0));
        gy.transition().duration(500).call(d3.axisLeft(y).ticks(4, '.0%'));
        label.text(`bin.thresholds(${rule}${rule === 'count' || rule === 'ticks' ? `(${count})` : ''}) → ${bins.length} bins`);
        bars.selectAll<SVGRectElement, d3.Bin<number, number>>('rect').data(bins).join('rect')
          .transition().duration(500)
          .attr('x', (b) => x(b.x0!) + 0.5).attr('width', (b) => Math.max(0, x(b.x1!) - x(b.x0!) - 1)).attr('y', (b) => y(dens(b))).attr('height', (b) => y(0) - y(dens(b)));
      }
      draw();
      if (stage.bar) {
        select(stage.bar, 'thresholds', rules, rule, (v) => ((rule = v), draw()));
        slider(stage.bar, 'count', [2, 60, 1], count, (v) => ((count = v), draw()));
      } else {
        stage.every(1400, (i) => {
          rule = rules[i % rules.length]!;
          count = [8, 24][i % 2]!;
          draw();
        });
      }
    },
    { height: 380 },
  );

export default mount;
