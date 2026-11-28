// Linear scale: ticks and tickFormat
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
      const m = 30;
      const x = d3.scaleLinear([0, 1], [m, width - m]);
      const specs = ['.0%', '$.2f', '~s', '+.1f', '.2e', ',.0f'] as const;
      const scales: [string, [number, number]][] = [['.0%', [0, 1]], ['$.2f', [0, 12.5]], ['~s', [0, 48000]], ['+.1f', [-3, 3]], ['.2e', [0, 0.004]], [',.0f', [1e6, 5.6e6]]];
      const rowLine = svg.append('line').attr('stroke', '#555').attr('x1', m).attr('x2', width - m).attr('y1', height / 2).attr('y2', height / 2);
      const g = svg.append('g');
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');

      function draw(spec: string, count: number): void {
        const domain = scales.find(([s]) => s === spec)?.[1] ?? [0, 1];
        x.domain(domain);
        const ticks = x.ticks(count);
        const format = x.tickFormat(count, spec);
        const t = g.selectAll<SVGGElement, number>('g').data(ticks, (d) => d);
        const enter = t.enter().append('g').attr('opacity', 0);
        enter.append('line').attr('y1', -6).attr('y2', 6).attr('stroke', '#4cc9f0').attr('stroke-width', 2);
        enter.append('text').attr('y', 26).attr('text-anchor', 'middle').attr('fill', '#fff');
        enter.merge(t).attr('transform', (d) => `translate(${x(d)},${height / 2})`).attr('opacity', 1)
          .select('text').text((d) => format(d)).attr('dy', (_, i) => (i % 2 ? '1.2em' : 0));
        t.exit().remove();
        rowLine.attr('y1', height / 2).attr('y2', height / 2);
        note.text(`x.domain([${domain}]).ticks(${count}) · tickFormat(${count}, "${spec}")`);
      }

      let spec: string = specs[0];
      let count = 8;
      if (stage.bar) {
        select(stage.bar, 'specifier', specs, '.0%', (v) => draw((spec = v), count));
        slider(stage.bar, 'count', [2, 20, 1], count, (v) => draw(spec, (count = v)));
        draw(spec, count);
      } else {
        draw(spec, 6);
        stage.every(1800, (i) => draw(specs[i % specs.length] ?? '.0%', 5 + (i % 3) * 2));
      }
    },
    { height: 220 },
  );

export default mount;
