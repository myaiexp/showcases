// easeBack overshoot, easeElastic amplitude and period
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
      const half = width / 2;
      const ts = d3.range(0, 1.0001, 0.005);
      const y = d3.scaleLinear([-0.6, 1.7], [height - 56, 30]);
      const panels = [
        { title: 'easeBackOut.overshoot', color: '#4cc9f0', x0: 0 },
        { title: 'easeElasticOut.amplitude · period', color: '#f72585', x0: half },
      ];
      const x = d3.scaleLinear([0, 1], [26, half - 14]);
      const gs = svg.selectAll('g').data(panels).join('g').attr('transform', (d) => `translate(${d.x0},0)`);
      gs.append('text').attr('x', 10).attr('y', 16).attr('fill', '#9aa3b2').attr('font-size', stage.preview ? 8 : 11).text((d) => d.title);
      gs.append('line').attr('x1', 26).attr('x2', half - 14).attr('y1', y(1)).attr('y2', y(1)).attr('stroke', '#ffffff30').attr('stroke-dasharray', '3 3');
      gs.append('line').attr('x1', 26).attr('x2', half - 14).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', '#ffffff30');
      const paths = gs.append('path').attr('fill', 'none').attr('stroke', (d) => d.color).attr('stroke-width', 3);
      const balls = gs.append('circle').attr('r', 7).attr('fill', (d) => d.color).attr('cx', 26);
      const read = gs.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', stage.preview ? 8 : 11);
      let s = 2.4;
      let amp = 1.4;
      let per = 0.4;
      function draw(el: number): void {
        const fns = [d3.easeBackOut.overshoot(s), d3.easeElasticOut.amplitude(amp).period(per)];
        paths.attr('d', (_, i) => d3.line<number>().x((t) => x(t)).y((t) => y(fns[i]!(t)))(ts));
        const t = (el % 2600) / 2600;
        balls.attr('cx', x(t)).attr('cy', (_, i) => y(fns[i]!(t)));
        read.text((_, i) => (i ? `amplitude ${amp.toFixed(2)} · period ${per.toFixed(2)}` : `overshoot ${s.toFixed(2)}`));
      }
      if (stage.bar) {
        slider(stage.bar, 'overshoot', [0, 6, 0.05], s, (v) => (s = v));
        slider(stage.bar, 'amplitude', [1, 3, 0.05], amp, (v) => (amp = v));
        slider(stage.bar, 'period', [0.1, 1.2, 0.01], per, (v) => (per = v));
      }
      stage.own(d3.timer((el) => {
        if (!stage.bar) { s = 2.5 + 2 * Math.sin(el / 1800); amp = 1.6 + 0.8 * Math.sin(el / 2300); per = 0.45 + 0.2 * Math.sin(el / 1500); }
        draw(el);
      }));
    },
    { height: 320 },
  );

export default mount;
