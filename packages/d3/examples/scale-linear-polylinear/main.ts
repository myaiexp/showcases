// Linear scale: polylinear domains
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
      const m = { t: 30, r: 16, b: 52, l: 40 };
      const x = d3.scaleLinear([0, 100], [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
      const scale = d3.scaleLinear<number>();
      const ramp = d3.scaleLinear<string>().range(['#0b1d51', '#3a86ff', '#ffd60a', '#ef233c']);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(5));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4));
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');
      const path = svg.append('path').attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 2.5);
      const stops = svg.append('g');
      const strip = svg.append('g').attr('transform', `translate(0,${height - 22})`);
      const xs = d3.range(0, 101, 1);

      function draw(domain: number[]): void {
        scale.domain(domain).range([0, 0.15, 0.8, 1]);
        ramp.domain(domain);
        path.attr('d', d3.line<number>((d) => x(d), (d) => y(scale(d)))(xs));
        stops.selectAll('circle').data(domain).join('circle').attr('r', 5).attr('fill', (d) => ramp(d)).attr('stroke', '#fff')
          .attr('cx', (d) => x(d)).attr('cy', (d) => y(scale(d)));
        strip.selectAll('rect').data(xs).join('rect').attr('x', (d) => x(d)).attr('width', (x(1) - x(0)) + 0.5).attr('height', 12).attr('fill', (d) => ramp(d));
        note.text(`domain [${domain.map((d) => d.toFixed(0))}] → range [0, 0.15, 0.8, 1]`);
      }
      draw([0, 25, 55, 100]);
      if (stage.preview) stage.own(d3.timer((t) => draw([0, 25 + 14 * Math.sin(t / 700), 62 + 16 * Math.cos(t / 900), 100])));
      else {
        const g = stage.ghost();
        void g;
        stage.own(d3.timer((t) => draw([0, 25 + 14 * Math.sin(t / 900), 62 + 16 * Math.cos(t / 1200), 100])));
      }
    },
    { height: 340 },
  );

export default mount;
