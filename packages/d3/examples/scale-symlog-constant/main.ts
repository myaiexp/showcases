// Symlog scale: zero crossing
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
      const m = 28;
      const random = d3.randomNormal.source(d3.randomLcg(5))(0, 1);
      const values = d3.range(60).map(() => Math.sign(random()) * Math.pow(10, 6 * Math.abs(random()) / 2.2));
      const x = d3.scaleSymlog([-1e6, 1e6], [m, width - m]);
      const axis = svg.append('g').attr('transform', `translate(0,${height - 40})`);
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');
      const dots = svg.append('g').selectAll('circle').data(values.map((v, i) => ({ v, i }))).join('circle').attr('r', 4.5)
        .attr('cy', (d) => 40 + ((d.i * 37) % 100) / 100 * (height - 110)).attr('fill', (d) => (d.v < 0 ? '#f72585' : '#4cc9f0')).attr('fill-opacity', 0.8);
      svg.append('line').attr('y1', 30).attr('y2', height - 40).attr('stroke', '#888').attr('stroke-dasharray', '3 3').attr('class', 'zero');

      function draw(c: number): void {
        x.constant(c);
        dots.attr('cx', (d) => x(d.v));
        svg.select('.zero').attr('x1', x(0)).attr('x2', x(0));
        axis.call(d3.axisBottom(x).tickValues([-1e6, -1e4, -100, 0, 100, 1e4, 1e6]).tickFormat(d3.format('~s')));
        note.text(`scaleSymlog().constant(${c < 1 ? c.toFixed(2) : c.toFixed(0)})`);
      }
      if (stage.bar) {
        slider(stage.bar, 'constant', [0.1, 1000, 0.1], 1, draw);
        draw(1);
      } else stage.own(d3.timer((t) => draw(Math.pow(10, 1.5 + 1.5 * Math.sin(t / 1300)))));
    },
    { height: 280 },
  );

export default mount;
