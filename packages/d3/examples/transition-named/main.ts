// Named transitions run side by side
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
      const dots = svg.selectAll('circle').data(d3.range(7)).join('circle').attr('cx', 30).attr('cy', (i) => 30 + i * ((height - 70) / 6)).attr('r', 8).attr('fill', '#4cc9f0');
      const note = svg.append('text').attr('x', 10).attr('y', height - 12).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      function move(this: SVGCircleElement): void {
        d3.select(this).transition('move').duration(1800).ease(d3.easeSinInOut).delay(0).attr('cx', width - 30).transition().duration(1800).ease(d3.easeSinInOut).attr('cx', 30).on('end', function () { move.call(this as SVGCircleElement); });
      }
      function pulse(this: SVGCircleElement): void {
        d3.select(this).transition('pulse').duration(500).attr('r', 15).attr('fill', '#f72585').transition().duration(500).attr('r', 8).attr('fill', '#4cc9f0').on('end', function () { pulse.call(this as SVGCircleElement); });
      }
      function start(): void {
        dots.each(function (_, i) { d3.select(this).transition('move').delay(i * 140).duration(0).on('end', function () { move.call(this as SVGCircleElement); }); });
        dots.each(function (_, i) { d3.select(this).transition('pulse').delay(i * 100).duration(0).on('end', function () { pulse.call(this as SVGCircleElement); }); });
        note.text('transition("move") + transition("pulse") on the same dots');
      }
      start();
      let step = 0;
      if (stage.bar) {
        button(stage.bar, 'interrupt "pulse"', () => { dots.interrupt('pulse'); note.text('interrupt("pulse"): moving on, pulse stopped'); });
        button(stage.bar, 'interrupt "move"', () => { dots.interrupt('move'); note.text('interrupt("move"): pulsing on, move stopped'); });
        button(stage.bar, 'restart both', () => { dots.interrupt('move').interrupt('pulse'); start(); });
      } else stage.every(3000, () => { step++; if (step % 3 === 1) { dots.interrupt('pulse'); note.text('interrupt("pulse")'); } else if (step % 3 === 2) { dots.interrupt('move').interrupt('pulse'); start(); } });
    },
    { height: 300 },
  );

export default mount;
