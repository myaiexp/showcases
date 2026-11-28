// Area: y0, y1 and a confidence band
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
      const m = { t: 20, r: 14, b: 26, l: 34 };
      const x = d3.scaleLinear([0, 10], [m.l, width - m.r]);
      const y = d3.scaleLinear([-3, 3], [height - m.b, m.t]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(5));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
      const xs = d3.range(0, 10.01, 0.2);
      const wide = svg.append('path').attr('fill', '#4cc9f0').attr('fill-opacity', 0.18);
      const tight = svg.append('path').attr('fill', '#4cc9f0').attr('fill-opacity', 0.35);
      const mean = svg.append('path').attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 2.5);

      function draw(spread: number, phase: number): void {
        const f = (d: number): number => 1.4 * Math.sin(d * 0.9 + phase) + 0.5 * Math.sin(d * 2.3 - phase);
        const sd = (d: number): number => spread * (0.35 + 0.3 * (1 + Math.sin(d * 0.7 + 1)) / 2 + d / 14);
        const band = (k: number) => d3.area<number>().x((d) => x(d)).y0((d) => y(f(d) - k * sd(d))).y1((d) => y(f(d) + k * sd(d))).curve(d3.curveBasis);
        wide.attr('d', band(2)(xs));
        tight.attr('d', band(1)(xs));
        mean.attr('d', d3.line<number>().x((d) => x(d)).y((d) => y(f(d))).curve(d3.curveBasis)(xs));
      }
      if (stage.bar) {
        let spread = 0.6;
        slider(stage.bar, 'spread', [0.1, 1.5, 0.05], spread, (v) => draw((spread = v), 0));
        draw(spread, 0);
        stage.own(d3.timer((t) => draw(spread, t / 2500)));
      } else stage.own(d3.timer((t) => draw(0.6 + 0.3 * Math.sin(t / 1600), t / 2000)));
    },
    { height: 340 },
  );

export default mount;
