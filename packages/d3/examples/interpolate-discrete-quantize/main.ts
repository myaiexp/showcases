// quantize(interpolator, n) palettes of growing n, and a discrete step function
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
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const fs = stage.preview ? 10 : 13;
      const interps = [d3.interpolateViridis, d3.interpolateRainbow, d3.interpolateCool];
      const names = ['interpolateViridis', 'interpolateRainbow', 'interpolateCool'];
      const rowH = (height - 56) / interps.length;
      let n = 5;
      const title = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#e9c46a').attr('font-size', fs + 1).attr('font-family', 'ui-monospace, monospace');
      const rows = svg.append('g').selectAll('g').data(interps).join('g').attr('transform', (_, i) => `translate(8,${28 + i * rowH})`);
      rows.append('text').attr('y', 0).attr('font-size', fs - 2).attr('fill', '#7b8ca3').attr('font-family', 'ui-monospace, monospace').text((_, i) => names[i]!);
      const steps = svg.append('text').attr('x', 8).attr('y', height - 8).attr('fill', '#9db4d0').attr('font-size', fs).attr('font-family', 'ui-monospace, monospace');
      const rowW = width - 16;
      // A smooth strip above each quantized one, so the sampling shows.
      rows.each(function (f) {
        const g = d3.select(this);
        g.selectAll('rect.smooth').data(d3.range(rowW)).join('rect').attr('class', 'smooth').attr('x', (i) => i).attr('y', 6).attr('width', 1.5).attr('height', 8).attr('fill', (i) => f(i / rowW));
        g.append('g').attr('class', 'q');
      });

      function draw(): void {
        title.text(`quantize(interpolator, ${n})`);
        rows.each(function (f) {
          const cols = d3.quantize(f, n);
          const w = rowW / n;
          d3.select(this).select('g.q').selectAll<SVGRectElement, string>('rect').data(cols).join('rect').attr('x', (_, i) => i * w).attr('y', 18).attr('width', w - 2).attr('height', rowH - 28).attr('rx', 3).attr('fill', (c) => c);
        });
        const words = ['sketch', 'draft', 'review', 'ship'];
        const dis = d3.interpolateDiscrete(words);
        steps.text(`interpolateDiscrete: ${d3.range(0, 1.0001, 0.25).map((t) => dis(Math.min(t, 0.999))).join(' · ')}`);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'n', [2, 24, 1], n, (v) => ((n = v), draw()));
      else stage.every(700, (i) => ((n = [3, 5, 8, 12, 6, 2][i % 6]!), draw()));
    },
    { height: 320 },
  );

export default mount;
