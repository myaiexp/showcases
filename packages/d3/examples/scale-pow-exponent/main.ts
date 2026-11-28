// Power scale: exponent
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
      const m = { t: 28, r: 16, b: 28, l: 36 };
      const x = d3.scaleLinear([0, 1], [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(5));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
      const fan = [0.25, 0.5, 1, 2, 3, 4];
      const color = d3.scaleOrdinal(fan, d3.schemeTableau10.slice(0, 6));
      const xs = d3.range(0, 1.001, 0.01);
      const curves = svg.append('g').attr('fill', 'none').selectAll('path').data(fan).join('path').attr('stroke', (d) => color(d)).attr('stroke-width', 1.5).attr('stroke-opacity', 0.55)
        .attr('d', (k) => { const s = d3.scalePow().exponent(k); return d3.line<number>((d) => x(d), (d) => y(s(d)))(xs); });
      const mine = svg.append('path').attr('fill', 'none').attr('stroke', '#fff').attr('stroke-width', 3);
      const beads = svg.append('g').selectAll('circle').data(fan).join('circle').attr('r', 4).attr('fill', (d) => color(d));
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');
      void curves;

      function draw(k: number, u: number): void {
        const s = d3.scalePow().exponent(k).domain([0, 1]).range([0, 1]);
        mine.attr('d', d3.line<number>((d) => x(d), (d) => y(s(d)))(xs));
        beads.attr('cx', x(u)).attr('cy', (e) => y(d3.scalePow().exponent(e)(u)));
        note.text(`scalePow().exponent(${k.toFixed(2)})  ·  input ${u.toFixed(2)} → ${s(u).toFixed(3)}`);
      }
      if (stage.bar) {
        let k = 0.5;
        slider(stage.bar, 'exponent', [0.1, 5, 0.05], k, (v) => draw((k = v), 0.5));
        draw(k, 0.5);
        stage.own(d3.timer((t) => draw(k, 0.5 + 0.45 * Math.sin(t / 900))));
      } else {
        stage.own(d3.timer((t) => draw(Math.exp(1.2 * Math.sin(t / 1800)), 0.5 + 0.45 * Math.sin(t / 700))));
      }
    },
    { height: 360 },
  );

export default mount;
