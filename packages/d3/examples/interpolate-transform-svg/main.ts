// A square carried between two transform strings: decomposed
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
      const s = Math.min(width, height) * 0.16;
      const from = `translate(${width * 0.2},${height * 0.7}) rotate(-60) scale(0.6)`;
      const to = `translate(${width * 0.8},${height * 0.35}) rotate(210) scale(1.4) skewX(20)`;
      const good = d3.interpolateTransformSvg(from, to);
      const naive = d3.interpolateString(from, to);

      const shape = (g: d3.Selection<SVGGElement, undefined, null, undefined>, fill: string, dash?: string) => {
        g.append('rect').attr('x', -s).attr('y', -s).attr('width', 2 * s).attr('height', 2 * s).attr('rx', 6).attr('fill', fill).attr('fill-opacity', dash ? 0 : 0.8).attr('stroke', dash ? '#e76f51' : '#fff').attr('stroke-dasharray', dash ?? null).attr('stroke-width', 2);
        g.append('path').attr('d', `M${-s * 0.5},${s * 0.4}L0,${-s * 0.7}L${s * 0.5},${s * 0.4}Z`).attr('fill', dash ? '#e76f51' : '#0b0f14').attr('opacity', dash ? 0.7 : 1);
      };
      svg.append('line').attr('x1', width * 0.2).attr('y1', height * 0.7).attr('x2', width * 0.8).attr('y2', height * 0.35).attr('stroke', '#233044');
      const ghost = svg.append('g');
      shape(ghost, '#e76f51', '5 4');
      const real = svg.append('g');
      shape(real, '#4c9be8');
      const fs = stage.preview ? 10 : 13;
      svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#4c9be8').attr('font-size', fs).attr('font-family', 'ui-monospace, monospace').text('interpolateTransformSvg');
      svg.append('text').attr('x', 8).attr('y', 16 + fs + 3).attr('fill', '#e76f51').attr('font-size', fs).attr('font-family', 'ui-monospace, monospace').text('interpolateString (naive)');

      const at = (t: number): void => {
        real.attr('transform', good(t));
        ghost.attr('transform', naive(t));
      };
      at(0);
      if (stage.bar) slider(stage.bar, 't', [0, 1, 0.005], 0, at);
      else stage.own(d3.timer((ms) => at(d3.easeCubicInOut(0.5 - 0.5 * Math.cos(ms / 1000)))));
    },
    { height: 380 },
  );

export default mount;
