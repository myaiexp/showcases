// selection.interrupt and d3.active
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
      const n = stage.preview ? 9 : 14;
      const x = d3.scalePoint(d3.range(n).map(String), [30, width - 30]);
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, n]);
      const dots = svg.selectAll('circle').data(d3.range(n)).join('circle').attr('r', 10).attr('cx', (i) => x(String(i))!).attr('cy', height / 2).attr('fill', (i) => color(i));
      const note = svg.append('text').attr('x', 10).attr('y', 18).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      function loop(this: SVGCircleElement): void {
        // the running transition schedules the next one after itself, with the dot's own delay
        d3.active(this)!
          .attr('cy', height * 0.2)
          .transition().duration(900).ease(d3.easeSinInOut).attr('cy', height * 0.8)
          .transition().duration(900).ease(d3.easeSinInOut).attr('cy', height / 2)
          .on('start', function () { loop.call(this as SVGCircleElement); });
      }
      function start(): void {
        dots.transition().delay((_, i) => i * 90).duration(900).ease(d3.easeSinInOut).attr('cy', height * 0.2).on('start', function () { loop.call(this as SVGCircleElement); });
        note.text('d3.active(this).transition() · looping');
      }
      function freeze(): void {
        dots.interrupt();
        note.text('selection.interrupt() · frozen where they were');
      }
      start();
      if (stage.bar) {
        button(stage.bar, 'interrupt', freeze);
        button(stage.bar, 'restart', () => { dots.interrupt(); start(); });
      }
    },
    { height: 300 },
  );

export default mount;
