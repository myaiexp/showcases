// A moving instant snapped by floor, round and ceil of four d3-time intervals
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const t0 = new Date(Date.UTC(2025, 2, 27));
      const t1 = new Date(Date.UTC(2025, 3, 4));
      const x = d3.scaleUtc([t0, t1], [preview ? 64 : 150, width - 14]);

      // Four intervals; every(6) keeps the hours divisible by six.
      const intervals: { name: string; interval: d3.CountableTimeInterval | d3.TimeInterval }[] = [
        { name: 'utcHour.every(6)', interval: d3.utcHour.every(6) ?? d3.utcHour },
        { name: 'utcDay', interval: d3.utcDay },
        { name: 'utcMonday', interval: d3.utcMonday },
        { name: 'utcMonth', interval: d3.utcMonth },
      ];
      const laneH = (height - 40) / intervals.length;
      const fs = preview ? 9 : 12;

      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      svg.append('g').attr('transform', `translate(0,${height - 22})`).call(d3.axisBottom(x).ticks(preview ? 4 : 8));
      const now = svg.append('line').attr('y1', 6).attr('y2', height - 22).attr('stroke', '#fff').attr('stroke-dasharray', '3,3');
      const caption = svg.append('text').attr('y', 12).attr('fill', '#fff').attr('font-size', fs);

      const lanes = intervals.map((d, i) => {
        const y = 22 + i * laneH + laneH / 2;
        const g = svg.append('g');
        g.append('text').attr('x', 6).attr('y', y + 4).attr('fill', 'currentColor').attr('font-size', fs).text(d.name);
        // The interval's own boundaries in view, from interval.range.
        g.selectAll('line')
          .data(d.interval.range(t0, t1))
          .join('line')
          .attr('x1', (t) => x(t))
          .attr('x2', (t) => x(t))
          .attr('y1', y - 7)
          .attr('y2', y + 7)
          .attr('stroke', '#555');
        const marks = ['floor', 'round', 'ceil'].map((k, j) =>
          g.append('circle').attr('cy', y).attr('r', preview ? 3.5 : 5).attr('fill', ['#7cc4ff', '#ffd166', '#ef8a6c'][j] ?? '#fff').attr('opacity', 0.9).attr('data-k', k),
        );
        return { ...d, marks };
      });

      // A timer moves the instant across the week; each lane shows where it floors, rounds and ceils.
      const fmt = d3.utcFormat('%a %d %b %H:%M');
      stage.own(
        d3.timer((elapsed) => {
          const t = new Date(+t0 + ((elapsed / 14000) % 1) * (+t1 - +t0));
          now.attr('x1', x(t)).attr('x2', x(t));
          caption.attr('x', Math.min(x(t) + 6, width - 150)).text(fmt(t));
          for (const lane of lanes) {
            const at = [lane.interval.floor(t), lane.interval.round(t), lane.interval.ceil(t)];
            lane.marks.forEach((m, j) => m.attr('cx', Math.max(0, Math.min(width, x(at[j] ?? t)))));
          }
        }),
      );
      if (!preview) {
        svg.append('text').attr('x', 6).attr('y', 12).attr('font-size', 12).attr('fill', '#7cc4ff').text('● floor');
        svg.append('text').attr('x', 62).attr('y', 12).attr('font-size', 12).attr('fill', '#ffd166').text('● round');
        svg.append('text').attr('x', 124).attr('y', 12).attr('font-size', 12).attr('fill', '#ef8a6c').text('● ceil');
      }
      stage.root.append(svg.node()!);
    },
    { height: 320 },
  );

export default mount;
