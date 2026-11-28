// A race between easings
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
      const lanes: [string, (t: number) => number][] = [
        ['easeLinear', d3.easeLinear], ['easeQuadInOut', d3.easeQuadInOut], ['easeCubicInOut', d3.easeCubicInOut], ['easeSinInOut', d3.easeSinInOut], ['easeExpInOut', d3.easeExpInOut],
        ['easeCircleInOut', d3.easeCircleInOut], ['easeBackInOut', d3.easeBackInOut], ['easeElasticOut', d3.easeElasticOut], ['easeBounceOut', d3.easeBounceOut],
      ];
      const rows = stage.preview ? 6 : 9;
      const rh = (height - 8) / rows;
      const labelW = stage.preview ? 0 : 120;
      const x = d3.scaleLinear([0, 1], [labelW + 16, width - 20]);
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, 9]);
      const g = svg.selectAll('g').data(lanes.slice(0, rows)).join('g').attr('transform', (_, i) => `translate(0,${6 + i * rh + rh / 2})`);
      g.append('line').attr('x1', x(0)).attr('x2', x(1)).attr('stroke', '#ffffff20');
      g.append('line').attr('x1', x(1)).attr('x2', x(1)).attr('y1', -rh / 2 + 2).attr('y2', rh / 2 - 2).attr('stroke', '#fff').attr('stroke-opacity', 0.5);
      if (!stage.preview) g.append('text').attr('x', 8).attr('dy', '0.35em').attr('fill', 'currentColor').attr('font-size', 11).text((d) => d[0]);
      const balls = g.append('circle').attr('r', Math.min(8, rh / 2 - 1)).attr('fill', (_, i) => color(i)).attr('cx', x(0));
      function run(): void {
        balls.interrupt().attr('cx', x(0));
        balls.each(function (d) {
          d3.select(this).transition().delay(0).duration(2200).ease(d[1]).attr('cx', x(1));
        });
      }
      run();
      if (stage.bar) button(stage.bar, 'run again', run);
      stage.every(3600, run);
    },
    { height: 400 },
  );

export default mount;
