// Joining: enter, update and exit functions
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
      const size = Math.min(34, width / 18);
      const g = svg.append('g').attr('font-family', 'ui-monospace, monospace').attr('font-size', size).attr('font-weight', 700);
      const legend = svg.append('g').attr('font-size', 11).attr('transform', `translate(10,${height - 12})`);
      [['enter', '#80ed99'], ['update', '#e8e8e8'], ['exit', '#f72585']].forEach(([t, c], i) => legend.append('text').attr('x', i * 76).attr('fill', c!).text(`● ${t}`));
      const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
      const random = d3.randomUniform.source(d3.randomLcg(1))(0, 1);
      const x = d3.scalePoint<string>().range([20, width - 20]);

      function update(data: string[]): void {
        x.domain(data);
                g.selectAll<SVGTextElement, string>('text')
          .data(data, (d) => d)
          .join(
            (enter) => enter.append('text').attr('fill', '#80ed99').attr('x', (d) => x(d) ?? 0).attr('y', -size).text((d) => d).call((e) => e.transition().duration(700).attr('y', height / 2)),
            (up) => up.attr('fill', '#e8e8e8').call((u) => u.transition().duration(700).attr('x', (d) => x(d) ?? 0).attr('y', height / 2)),
            (exit) => exit.attr('fill', '#f72585').call((e) => e.transition().duration(700).attr('y', height + size).remove()),
          )
          .attr('text-anchor', 'middle');
      }
      const pick = (): string[] => d3.shuffler(random)(alphabet.slice()).slice(0, 10 + Math.floor(random() * 6)).sort(d3.ascending);
      update(pick());
      if (stage.bar) button(stage.bar, 'new letters', () => update(pick()));
      stage.every(1700, () => update(pick()));
    },
    { height: 240 },
  );

export default mount;
