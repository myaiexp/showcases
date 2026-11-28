// A UTC time axis whose domain shrinks from a decade to days
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const m = 20;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const start = new Date('2024-03-10T00:00:00Z');
      const spans = [d3.utcYear.offset(start, 10), d3.utcYear.offset(start, 2), d3.utcMonth.offset(start, 3), d3.utcDay.offset(start, 10), d3.utcHour.offset(start, 30)];
      const names = ['10 years', '2 years', '3 months', '10 days', '30 hours'];
      const x = d3.scaleUtc([start, spans[0]!], [m, width - m]);
      const caption = svg.append('text').attr('x', m).attr('y', 30).attr('fill', '#e9c46a').attr('font-size', stage.preview ? 13 : 20).attr('font-weight', 600);
      const note = svg.append('text').attr('x', m).attr('y', 50).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 13);
      const g = svg.append('g').attr('transform', `translate(0,${height * 0.58})`).attr('color', '#4c9be8');

      function go(i: number): void {
        const end = spans[i % spans.length]!;
        x.domain([start, end]);
        const t = g.transition().duration(1400);
        t.call(d3.axisBottom(x).ticks(stage.preview ? 4 : 8));
        const ticks = x.ticks(stage.preview ? 4 : 8);
        caption.text(`domain = ${names[i % names.length]}`);
        note.text(`${ticks.length} ticks · ${ticks.length > 1 ? d3.utcFormat('%Y-%m-%d %H:%M')(ticks[0]!) : ''}`);
      }
      go(0);
      stage.every(2400, (i) => go(i));
    },
    { height: 260 },
  );

export default mount;
