// d3.timer: a clock face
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
      const R = Math.min(width, height) / 2 - 12;
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
      g.append('circle').attr('r', R).attr('fill', '#ffffff08').attr('stroke', '#ffffff40');
      g.append('g').selectAll('line').data(d3.range(60)).join('line').attr('stroke', '#fff').attr('stroke-opacity', (i) => (i % 5 ? 0.25 : 0.8))
        .attr('y1', -R + 4).attr('y2', (i) => -R + (i % 5 ? 8 : 14)).attr('transform', (i) => `rotate(${i * 6})`);
      const hands = [
        { len: 0.55, w: 5, color: '#4cc9f0', per: 60 * 60 * 1000 },
        { len: 0.8, w: 3, color: '#ffd60a', per: 60 * 1000 },
        { len: 0.9, w: 1.5, color: '#f72585', per: 1000 },
      ];
      // a quickened clock: one real second is one second, one minute hand turn is 6 s, one hour hand turn is 72 s
      const speed = [1 / 12, 1 / 6, 1];
      void speed;
      const hs = g.selectAll('line.hand').data(hands).join('line').attr('class', 'hand').attr('stroke-linecap', 'round').attr('stroke', (d) => d.color).attr('stroke-width', (d) => d.w).attr('y2', (d) => -R * d.len);
      g.append('circle').attr('r', 4).attr('fill', '#fff');
      const read = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      let timer: d3.Timer | undefined;
      function start(): void {
        timer?.stop();
        timer = stage.own(d3.timer((elapsed) => {
          hs.attr('transform', (d, i) => `rotate(${((elapsed / [72000, 6000, 1000][i]!) % 1) * 360})`);
          read.text(`elapsed ${(elapsed / 1000).toFixed(1)} s`);
        }));
      }
      start();
      if (stage.bar) {
        button(stage.bar, 'timer.stop()', () => { timer?.stop(); read.text('stopped'); });
        button(stage.bar, 'new d3.timer', start);
      }
      void hands;
    },
    { height: 380 },
  );

export default mount;
