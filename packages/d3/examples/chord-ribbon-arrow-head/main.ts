// ribbonArrow with a swept headRadius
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
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const R = Math.min(width, height) / 2 - 14;
      const n = 7;
      const color = d3.scaleSequential(d3.interpolateYlGnBu).domain([-2, n]);
      let head = R * 0.25, pad = 0.01;
      const arrow = d3.ribbonArrow().radius(R);
      const paths = svg.append('g').selectAll('path').data(d3.range(n)).join('path').attr('fill', (i) => color(i)).attr('fill-opacity', 0.85);
      const label = svg.append('text').attr('x', -width / 2 + 10).attr('y', -height / 2 + 18).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 12).attr('font-family', 'ui-monospace, monospace');

      function draw(): void {
        arrow.headRadius(head).padAngle(pad);
        paths.attr('d', (i) => {
          // Sources fill the top of the circle, each aimed at its own slot at the bottom.
          const a0 = -1.1 + (i * 2.2) / n;
          const b0 = Math.PI - 1.0 + (i * 2.0) / n;
          return arrow({ source: { startAngle: a0, endAngle: a0 + 2.2 / n - 0.03, radius: R }, target: { startAngle: b0, endAngle: b0 + 2.0 / n - 0.03, radius: R } }) as unknown as string;
        });
        label.text(`headRadius(${Math.round(head)})  padAngle(${pad.toFixed(2)})`);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'headRadius', [0, R, 1], head, (v) => ((head = v), draw()));
        slider(stage.bar, 'padAngle', [0, 0.1, 0.005], pad, (v) => ((pad = v), draw()));
      } else {
        stage.own(d3.timer((t) => ((head = R * (0.05 + 0.4 * (0.5 + 0.5 * Math.sin(t / 700)))), draw())));
      }
    },
    { height: 460 },
  );

export default mount;
