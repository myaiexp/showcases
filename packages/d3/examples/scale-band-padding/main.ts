// Band scale: padding and bandwidth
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
      const m = { t: 38, r: 12, b: 34, l: 12 };
      const letters = 'ABCDEFGHIJ'.split('').slice(0, stage.preview ? 7 : 10);
      const heights = [0.55, 0.9, 0.4, 0.75, 1, 0.3, 0.65, 0.85, 0.5, 0.7];
      const x = d3.scaleBand(letters, [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
      const color = d3.scaleOrdinal(letters, d3.schemeSpectral[10]!);
      const ranges = svg.append('rect').attr('y', height - m.b + 6).attr('height', 4).attr('fill', '#ffffff30');
      const bars = svg.append('g').selectAll('rect').data(letters).join('rect').attr('fill', (d) => color(d)).attr('y', (_, i) => y(heights[i]!)).attr('height', (_, i) => y(0) - y(heights[i]!));
      const labels = svg.append('g').selectAll('text').data(letters).join('text').attr('text-anchor', 'middle').attr('y', height - 8).attr('fill', 'currentColor').text((d) => d);
      const step = svg.append('path').attr('fill', 'none').attr('stroke', '#fff');
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');

      function draw(inner: number, outer: number): void {
        x.paddingInner(inner).paddingOuter(outer);
        bars.attr('x', (d) => x(d) ?? 0).attr('width', x.bandwidth());
        labels.attr('x', (d) => (x(d) ?? 0) + x.bandwidth() / 2);
        ranges.attr('x', m.l).attr('width', width - m.l - m.r);
        // the first step: from one band's left edge to the next band's left edge
        const x0 = x(letters[0]!) ?? 0;
        step.attr('d', `M${x0},${m.t - 12}v-5H${x0 + x.step()}v5`);
        note.attr('y', m.t - 20).attr('x', x0 + x.step() + 8).text(`step ${x.step().toFixed(1)} · bandwidth ${x.bandwidth().toFixed(1)}`);
      }
      let inner = 0.2;
      let outer = 0.1;
      if (stage.bar) {
        slider(stage.bar, 'paddingInner', [0, 1, 0.01], inner, (v) => draw((inner = v), outer));
        slider(stage.bar, 'paddingOuter', [0, 1, 0.01], outer, (v) => draw(inner, (outer = v)));
        draw(inner, outer);
      } else stage.own(d3.timer((t) => draw(0.45 + 0.4 * Math.sin(t / 900), 0.5 + 0.5 * Math.sin(t / 1400))));
    },
    { height: 320 },
  );

export default mount;
