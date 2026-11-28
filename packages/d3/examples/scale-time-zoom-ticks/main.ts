// Time scale: ticks at every zoom level
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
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
      const m = 22;
      const centre = new Date(2024, 5, 14, 9, 30).getTime();
      const spans: [string, number][] = [['a decade', 3.2e11], ['a year', 3.15e10], ['a month', 2.6e9], ['a day', 8.64e7], ['an hour', 3.6e6]];
      const rows = spans.slice(0, stage.preview ? 4 : 5);
      const rowH = (height - 10) / rows.length;
      const x = d3.scaleTime().range([m, width - m]);
      const groups = svg.selectAll('g').data(rows).join('g').attr('transform', (_, i) => `translate(0,${6 + i * rowH + rowH * 0.45})`);
      groups.append('text').attr('x', m).attr('y', -6).attr('fill', '#9aa3b2').attr('font-size', 10).text((d) => d[0]);

      function draw(zoom: number): void {
        // each row is the same scale at a different domain width; zoom nudges them all
        groups.each(function (d) {
          const half = (d[1] * zoom) / 2;
          x.domain([new Date(centre - half), new Date(centre + half)]);
          d3.select(this).selectAll<SVGGElement, unknown>('g.axis').data([0]).join('g').attr('class', 'axis').attr('transform', 'translate(0,8)')
            .call(d3.axisBottom(x).ticks(width < 400 ? 3 : 7));
        });
      }
      if (stage.bar) slider(stage.bar, 'zoom factor', [0.2, 2, 0.05], 1, draw);
      draw(1);
      if (stage.preview) stage.own(d3.timer((t) => draw(1 + 0.7 * Math.sin(t / 1200))));
    },
    { height: 380 },
  );

export default mount;
