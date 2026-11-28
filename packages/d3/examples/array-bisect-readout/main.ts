// Pointer x → date → bisector.center → the nearest point of a series
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { walk, type WalkPoint } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const m = { t: 20, r: 12, b: 26, l: 34 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const data = walk();
      const x = d3.scaleUtc(d3.extent(data, (d) => d.date) as [Date, Date], [m.l, width - m.r]);
      const y = d3.scaleLinear(d3.extent(data, (d) => d.value) as [number, number], [height - m.b, m.t]).nice();
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(stage.preview ? 4 : 8).tickSizeOuter(0));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5)).call((g) => g.select('.domain').remove());
      svg.append('path').datum(data).attr('fill', 'none').attr('stroke', '#4c9be8').attr('stroke-width', 1.6).attr('d', d3.line<WalkPoint>().x((d) => x(d.date)).y((d) => y(d.value)));
      const bisect = d3.bisector<WalkPoint, Date>((d) => d.date);
      const rule = svg.append('line').attr('y1', m.t).attr('y2', height - m.b).attr('stroke', '#e9c46a').attr('stroke-dasharray', '3 3').attr('display', 'none');
      const cursor = svg.append('line').attr('y1', m.t).attr('y2', height - m.b).attr('stroke', '#566a85').attr('display', 'none');
      const dot = svg.append('circle').attr('r', 5).attr('fill', '#e9c46a').attr('stroke', '#fff').attr('display', 'none');
      const label = svg.append('text').attr('x', m.l + 6).attr('y', 15).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const fmt = d3.utcFormat('%b %-d');

      function at(px: number): void {
        const date = x.invert(px);
        const i = bisect.center(data, date);
        const d = data[i]!;
        cursor.attr('display', null).attr('x1', px).attr('x2', px);
        rule.attr('display', null).attr('x1', x(d.date)).attr('x2', x(d.date));
        dot.attr('display', null).attr('cx', x(d.date)).attr('cy', y(d.value));
        label.text(`center → ${fmt(d.date)}  ${d.value.toFixed(1)}   (left ${bisect.left(data, date)}, right ${bisect.right(data, date)}, index ${i})`.slice(0, stage.preview ? 38 : 120));
      }
      svg.on('pointermove', (e) => at(d3.pointer(e)[0])).on('pointerleave', () => (cursor.attr('display', 'none'), rule.attr('display', 'none'), dot.attr('display', 'none')));
      at(width / 2);
      if (stage.preview) {
        const ghost = stage.ghost();
        const route = d3.range(0, 1.0001, 0.05).map((t): [number, number] => [m.l + (width - m.l - m.r) * t, height * 0.4]);
        void (async () => {
          while (stage.alive) await ghost.glide(svg.node()!, route, 5500);
        })();
      }
    },
    { height: 380 },
  );

export default mount;
