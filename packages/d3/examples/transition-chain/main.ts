// Chained transitions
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
      const x0 = 40, x1 = width - 40, y0 = 50, y1 = height - 70;
      const label = svg.append('text').attr('x', 10).attr('y', height - 12).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      const path = svg.append('path').attr('fill', 'none').attr('stroke', '#ffffff25').attr('stroke-dasharray', '4 4').attr('d', `M${x0},${y0}H${x1}V${y1}H${x0}Z`);
      void path;
      const ball = svg.append('circle').attr('cx', x0).attr('cy', y0).attr('r', 12).attr('fill', '#4cc9f0');
      function go(): void {
        ball.attr('cx', x0).attr('cy', y0).attr('r', 12).attr('fill', '#4cc9f0');
        label.text('transition().attr("cx", x1)');
        ball.transition().duration(900).ease(d3.easeCubicInOut).attr('cx', x1)
          .on('start', () => label.text('.attr("cx", x1)  — easeCubicInOut'))
          .transition().duration(700).ease(d3.easeBounceOut).attr('cy', y1)
          .on('start', () => label.text('.transition().attr("cy", y1)  — easeBounceOut'))
          .transition().duration(800).ease(d3.easeElasticOut).attr('r', 26).attr('fill', '#f72585')
          .on('start', () => label.text('.transition().attr("r", 26)  — easeElasticOut'))
          .transition().delay(300).duration(1000).ease(d3.easeSinInOut).attr('cx', x0).attr('cy', y0).attr('r', 12).attr('fill', '#4cc9f0')
          .on('start', () => label.text('.transition().delay(300) back home'));
      }
      go();
      if (stage.bar) button(stage.bar, 'restart chain', go);
      stage.every(4800, go);
    },
    { height: 320 },
  );

export default mount;
