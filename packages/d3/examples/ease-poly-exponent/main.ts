// easePoly and its exponent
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
      const m = { t: 22, r: 16, b: 46, l: 34 };
      const x = d3.scaleLinear([0, 1], [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 1], [height - m.b, m.t]);
      svg.append('g').attr('transform', `translate(0,${height - m.b})`).call(d3.axisBottom(x).ticks(5));
      svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
      const ts = d3.range(0, 1.0001, 0.01);
      const paths = ['#4cc9f0', '#ffd60a', '#f72585'].map((c) => svg.append('path').attr('fill', 'none').attr('stroke', c).attr('stroke-width', 2.5));
      const dot = svg.append('circle').attr('r', 6).attr('fill', '#f72585').attr('cy', height - 18);
      const track = svg.append('line').attr('x1', m.l).attr('x2', width - m.r).attr('y1', height - 18).attr('y2', height - 18).attr('stroke', '#ffffff30');
      void track;
      const label = svg.append('text').attr('x', m.l + 8).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      let e = 3;
      function draw(): void {
        const eases = [d3.easePolyIn.exponent(e), d3.easePolyOut.exponent(e), d3.easePolyInOut.exponent(e)];
        paths.forEach((p, i) => p.attr('d', d3.line<number>().x((t) => x(t)).y((t) => y(eases[i]!(t)))(ts)));
        label.text(stage.preview ? `easePoly.exponent(${e.toFixed(2)})` : `easePoly.exponent(${e.toFixed(2)})   blue in · gold out · pink in-out`);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'exponent', [0.2, 8, 0.05], e, (v) => { e = v; draw(); });
      stage.own(d3.timer((el) => {
        if (!stage.bar) { e = 3 + 2.6 * Math.sin(el / 1600); draw(); }
        dot.attr('cx', x(d3.easePolyInOut.exponent(e)((el % 2400) / 2400)));
      }));
    },
    { height: 340 },
  );

export default mount;
