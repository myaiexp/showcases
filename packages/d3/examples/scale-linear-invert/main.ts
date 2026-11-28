// Linear scale: invert the pointer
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
      const m = { t: 26, r: 16, b: 28, l: 36 };
      const x = d3.scaleLinear([0, 4 * Math.PI], [m.l, width - m.r]);
      const y = d3.scaleLinear([-1.6, 1.6], [height - m.b, m.t]);
      const f = (v: number): number => Math.sin(v) + 0.5 * Math.sin(2.7 * v);
      const points = d3.range(0, 4 * Math.PI, 0.05).map((v): [number, number] => [v, f(v)]);

      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(6));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
      svg.append('path').datum(points).attr('fill', 'none').attr('stroke', '#4cc9f0').attr('stroke-width', 2.5)
        .attr('d', d3.line((d) => x(d[0]), (d) => y(d[1])));

      const cross = svg.append('g').attr('display', 'none');
      cross.append('line').attr('stroke', '#f72585').attr('y1', m.t).attr('y2', height - m.b);
      const dot = cross.append('circle').attr('r', 5).attr('fill', '#f72585');
      const text = cross.append('text').attr('fill', '#fff').attr('font-weight', 600).attr('y', m.t - 8);

      function show(px: number): void {
        // invert: pixel back to a value in the domain
        const v = Math.max(0, Math.min(4 * Math.PI, x.invert(px)));
        cross.attr('display', null);
        cross.select('line').attr('x1', x(v)).attr('x2', x(v));
        dot.attr('cx', x(v)).attr('cy', y(f(v)));
        const right = x(v) > width / 2;
        text.attr('text-anchor', right ? 'end' : 'start').attr('x', x(v) + (right ? -8 : 8)).text(`x.invert(${px.toFixed(0)}) = ${v.toFixed(2)}`);
      }
      svg.on('pointermove', (event) => show(d3.pointer(event)[0])).on('pointerleave', () => cross.attr('display', 'none'));

      if (stage.preview) {
        const g = stage.ghost();
        const run = (): Promise<void> => g.glide(svg.node()!, [[m.l + 10, 80], [width - m.r - 10, 100]], 5000);
        stage.every(5200, run);
        run();
      }
    },
    { height: 340 },
  );

export default mount;
