// transition.selection, merge, filter and select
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
      const n = 16;
      const random = d3.randomUniform.source(d3.randomLcg(31))(0.2, 1);
      const x = d3.scaleBand(d3.range(n), [10, width - 10]).padding(0.2);
      const y = d3.scaleLinear([0, 1], [height - 40, 30]);
      const groups = svg.selectAll('g').data(d3.range(n)).join('g').attr('transform', (i) => `translate(${x(i)},0)`);
      groups.append('rect').attr('width', x.bandwidth()).attr('y', y(0)).attr('height', 0).attr('fill', '#556');
      groups.append('circle').attr('cx', x.bandwidth() / 2).attr('cy', y(0)).attr('r', 3).attr('fill', '#fff');
      const note = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      function go(): void {
        const values = d3.range(n).map(() => random());
        const t = groups.transition().duration(900).ease(d3.easeCubicInOut);
        const bars = t.select('rect');                                  // transition.select: the rect inside each group
        const odd = bars.filter((i) => (i as number) % 2 === 1);       // transition.filter
        const even = bars.filter((i) => (i as number) % 2 === 0);
        const both = odd.merge(even);                                    // transition.merge
        bars.attr('y', (i) => y(values[i as number]!)).attr('height', (i) => y(0) - y(values[i as number]!));
        odd.attr('fill', '#f72585');
        even.attr('fill', '#4cc9f0');
        t.select('circle').attr('cy', (i) => y(values[i as number]!));
        // transition.selection(): back to a selection, here to read what the transition touched
        note.text(`filter → ${odd.size()} odd + ${even.size()} even = merge ${both.size()} · selection().size() ${both.selection().size()} · empty ${both.empty()}`);
      }
      go();
      stage.every(1700, go);
    },
    { height: 300 },
  );

export default mount;
