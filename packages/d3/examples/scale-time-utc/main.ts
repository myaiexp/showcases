// Time scale: local time against UTC
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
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
      const m = 24;
      const start = Date.UTC(2024, 2, 8, 12);
      const domain = (days: number): [Date, Date] => [new Date(start), new Date(start + days * 864e5)];
      const local = d3.scaleTime(domain(5), [m, width - m]);
      const utc = d3.scaleUtc(domain(5), [m, width - m]);
      const offset = -new Date(start).getTimezoneOffset() / 60;
      svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text(`this browser is UTC${offset >= 0 ? '+' : ''}${offset}`);
      const mid = height / 2;
      const gl = svg.append('g').attr('transform', `translate(0,${mid - 28})`);
      const gu = svg.append('g').attr('transform', `translate(0,${mid + 36})`);
      svg.append('text').attr('x', m).attr('y', mid - 54).attr('fill', '#4cc9f0').text('scaleTime (local midnights)');
      svg.append('text').attr('x', m).attr('y', mid + 14).attr('fill', '#f72585').text('scaleUtc (UTC midnights)');
      const band = svg.append('rect').attr('y', mid - 30).attr('height', 68).attr('fill', '#ffffff10');

      function draw(nice: boolean, days: number): void {
        local.domain(domain(days));
        utc.domain(domain(days));
        if (nice) local.nice(), utc.nice();
        gl.call(d3.axisBottom(local).ticks(d3.timeDay)).selectAll('line').attr('stroke', '#4cc9f0');
        gu.call(d3.axisBottom(utc).ticks(d3.utcDay)).selectAll('line').attr('stroke', '#f72585');
        // the gap between the two midnights, shown as a band at the first tick
        const a = local(d3.timeDay.ceil(local.domain()[0]!));
        const b = utc(d3.utcDay.ceil(utc.domain()[0]!));
        band.attr('x', Math.min(a, b)).attr('width', Math.abs(a - b));
      }
      let nice = false;
      if (stage.bar) toggle(stage.bar, 'nice', false, (v) => draw((nice = v), 5));
      draw(nice, 5);
      if (stage.preview) stage.own(d3.timer((t) => draw(false, 3 + 2 * Math.sin(t / 1500))));
    },
    { height: 240 },
  );

export default mount;
