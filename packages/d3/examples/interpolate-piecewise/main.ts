// piecewise() over numbers, colours and positions, driven by one t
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
      const fs = stage.preview ? 10 : 13;
      const stops = [0.8, 0.15, 0.6, 0.3, 0.9];
      const colorStops = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#264dd9'];
      const tour = [[0.1, 0.8], [0.35, 0.2], [0.6, 0.7], [0.9, 0.25]];
      const m = { l: 10, r: 10, t: 24 };
      const pw = width - m.l - m.r;
      const ph = height * 0.4;

      const num = d3.piecewise(d3.interpolateNumber, stops);
      const col = d3.piecewise(d3.interpolateHcl, colorStops);
      const pos = d3.piecewise(d3.interpolateArray, tour);

      svg.append('text').attr('x', m.l).attr('y', 14).attr('fill', '#9db4d0').attr('font-size', fs - 1).attr('font-family', 'ui-monospace, monospace').text('piecewise(interpolateNumber, [...])');
      const x = d3.scaleLinear([0, 1], [m.l, m.l + pw]);
      const y = d3.scaleLinear([0, 1], [m.t + ph, m.t]);
      const ts = d3.range(0, 1.0001, 0.005);
      svg.append('path').attr('fill', 'none').attr('stroke', '#4c9be8').attr('stroke-width', 2).attr('d', d3.line<number>().x(x).y((t) => y(num(t)))(ts));
      svg.append('g').selectAll('circle').data(stops).join('circle').attr('cx', (_, i) => x(i / (stops.length - 1))).attr('cy', (d) => y(d)).attr('r', 3.5).attr('fill', '#e9c46a');
      const dot = svg.append('circle').attr('r', 6).attr('fill', '#fff');

      const by = m.t + ph + 14;
      svg.append('text').attr('x', m.l).attr('y', by + 6).attr('fill', '#9db4d0').attr('font-size', fs - 1).attr('font-family', 'ui-monospace, monospace').text('piecewise(interpolateHcl, colours)');
      svg.append('g').selectAll('rect').data(d3.range(pw)).join('rect').attr('x', (i) => m.l + i).attr('y', by + 12).attr('width', 1.5).attr('height', 16).attr('fill', (i) => col(i / pw));
      const tick = svg.append('rect').attr('y', by + 8).attr('width', 3).attr('height', 24).attr('fill', '#fff');

      const ay = by + 46;
      const bh = height - ay - 6;
      svg.append('text').attr('x', m.l).attr('y', ay).attr('fill', '#9db4d0').attr('font-size', fs - 1).attr('font-family', 'ui-monospace, monospace').text('piecewise(interpolateArray, points)');
      const px = d3.scaleLinear([0, 1], [m.l, m.l + pw]), py = d3.scaleLinear([0, 1], [ay + 6, ay + bh]);
      svg.append('path').attr('fill', 'none').attr('stroke', '#566a85').attr('d', d3.line<number>().x((t) => px(pos(t)[0]!)).y((t) => py(pos(t)[1]!))(ts));
      const ball = svg.append('circle').attr('r', 6).attr('fill', '#4cc9a0');

      function at(t: number): void {
        dot.attr('cx', x(t)).attr('cy', y(num(t)));
        tick.attr('x', m.l + t * pw - 1);
        ball.attr('cx', px(pos(t)[0]!)).attr('cy', py(pos(t)[1]!));
        dot.attr('fill', col(t));
      }
      at(0);
      if (stage.bar) slider(stage.bar, 't', [0, 1, 0.001], 0, at);
      else stage.own(d3.timer((ms) => at((ms / 6000) % 1)));
    },
    { height: 420 },
  );

export default mount;
