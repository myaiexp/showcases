// Staggering with delay and duration functions
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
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
      const n = stage.preview ? 24 : 40;
      const random = d3.randomUniform.source(d3.randomLcg(8))(0.1, 1);
      const x = d3.scaleBand(d3.range(n), [10, width - 10]).padding(0.15);
      const y = d3.scaleLinear([0, 1], [height - 40, 24]);
      const color = d3.scaleSequential(d3.interpolateMagma).domain([0, 1.1]);
      const rules: Record<string, (d: number, i: number) => number> = {
        'delay((d, i) => i * 40)': (_, i) => i * 40,
        'delay((d, i) => |i - n/2| * 60)': (_, i) => Math.abs(i - n / 2) * 60,
        'delay(() => random * 1200)': (_, i) => ((i * 7919) % 997) * 1.2,
        'delay((d) => d * 1200)': (d) => d * 1200,
      };
      const names = Object.keys(rules);
      const label = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      const bars = svg.append('g').selectAll('rect').data(d3.range(n).map(() => random())).join('rect').attr('x', (_, i) => x(i)!).attr('width', x.bandwidth()).attr('y', y(0)).attr('height', 0).attr('rx', 2);
      let rule = names[0]!;
      let up = true;
      function go(): void {
        const data = up ? bars.data() : bars.data().map(() => 0);
        bars.transition().delay(rules[rule]!).duration((d, i) => 500 + (i % 5) * 80).ease(d3.easeCubicOut)
          .attr('y', (_, i) => (up ? y(bars.data()[i]!) : y(0))).attr('height', (_, i) => (up ? y(0) - y(bars.data()[i]!) : 0)).attr('fill', (_, i) => color(up ? bars.data()[i]! : 0));
        void data;
        label.text(`transition().${rule}.duration(…)`);
        up = !up;
      }
      go();
      if (stage.bar) select(stage.bar, 'delay rule', names, rule, (v) => { rule = v; up = true; bars.interrupt(); bars.attr('height', 0).attr('y', y(0)); go(); });
      stage.every(2800, () => { if (!stage.bar || true) { go(); } });
    },
    { height: 320 },
  );

export default mount;
