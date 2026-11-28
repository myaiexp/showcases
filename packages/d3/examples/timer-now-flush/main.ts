// d3.now and timerFlush: frame time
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
      const n = 80;
      const gaps: number[] = d3.range(n).map(() => 0);
      const x = d3.scaleBand(d3.range(n), [12, width - 12]).padding(0.15);
      const y = d3.scaleLinear([0, 40], [height - 36, 26]);
      svg.append('g').attr('transform', `translate(12,0)`).call(d3.axisLeft(y).ticks(4).tickFormat((d) => `${d} ms`)).attr('transform', 'translate(34,0)');
      const bars = svg.append('g').selectAll('rect').data(d3.range(n)).join('rect').attr('x', (i) => x(i)! + 24).attr('width', x.bandwidth() * 0.9).attr('fill', '#4cc9f0');
      const line16 = svg.append('line').attr('x1', 34).attr('x2', width - 8).attr('y1', y(16.7)).attr('y2', y(16.7)).attr('stroke', '#f72585').attr('stroke-dasharray', '3 3');
      void line16;
      const note = svg.append('text').attr('x', 40).attr('y', 14).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      let last = d3.now();
      let same = 0;
      stage.own(d3.timer(() => {
        const now = d3.now();
        gaps.push(now - last);
        gaps.shift();
        last = now;
        bars.attr('y', (i) => y(Math.min(40, gaps[i]!))).attr('height', (i) => y(0) - y(Math.min(40, gaps[i]!)));
                if (d3.now() === now) same++; // every read inside one callback is the same clock
        note.text(stage.preview ? `frame ${gaps[n - 1]!.toFixed(1)} ms` : `d3.now() = ${now.toFixed(0)} · frame ${gaps[n - 1]!.toFixed(1)} ms · clock stable ${same}×`);
      }));
      if (stage.bar) button(stage.bar, 'd3.timerFlush()', () => { d3.timerFlush(); note.text('timerFlush() ran every due timer now'); });
    },
    { height: 280 },
  );

export default mount;
