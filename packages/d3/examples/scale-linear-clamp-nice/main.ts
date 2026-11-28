// Linear scale: clamp and nice
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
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
      const m = 34;
      const values = [-20, -5, 4, 18, 33, 47, 62, 78, 91, 104, 125];
      const x = d3.scaleLinear([3.7, 96.3], [m, width - m]);
      const frame = svg.append('rect').attr('y', 40).attr('height', height - 100).attr('fill', 'none').attr('stroke', '#555').attr('stroke-dasharray', '4 3');
      const axis = svg.append('g').attr('transform', `translate(0,${height - 50})`);
      const dots = svg.append('g').selectAll('circle').data(values).join('circle').attr('r', 6).attr('cy', (_, i) => 62 + (i % 5) * ((height - 130) / 4))
        .attr('fill', (d) => (d < 0 || d > 100 ? '#f72585' : '#4cc9f0')).attr('fill-opacity', 0.9);
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');

      function draw(clamp: boolean, nice: boolean): void {
        x.domain([3.7, 96.3]).clamp(clamp);
        if (nice) x.nice();
        dots.transition().duration(600).attr('cx', (d) => x(d));
        frame.attr('x', m).attr('width', width - 2 * m);
        axis.transition().duration(600).call(d3.axisBottom(x).ticks(8));
        note.text(`domain ${x.domain().map((d) => +d.toFixed(1)).join(' to ')} · clamp(${clamp}) · nice(${nice})`);
      }

      let clamp = false;
      let nice = false;
      if (stage.bar) {
        toggle(stage.bar, 'clamp', clamp, (v) => draw((clamp = v), nice));
        toggle(stage.bar, 'nice', nice, (v) => draw(clamp, (nice = v)));
        draw(clamp, nice);
      } else {
        draw(false, false);
        stage.every(1800, (i) => draw(i % 4 >= 2, i % 2 === 1));
      }
    },
    { height: 330 },
  );

export default mount;
