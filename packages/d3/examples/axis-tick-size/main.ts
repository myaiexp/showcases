// tickSizeInner and tickSizeOuter, including negative sizes that draw a grid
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
      const m = { top: 30, right: 16, bottom: 30, left: 38 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const x = d3.scaleLinear([0, 100], [m.left, width - m.right]);
      const y = d3.scaleLinear([0, 50], [height - m.bottom, m.top]);
      const gx = svg.append('g').attr('transform', `translate(0,${height - m.bottom})`).attr('color', '#4c9be8');
      const gy = svg.append('g').attr('transform', `translate(${m.left},0)`).attr('color', '#e9c46a');
      const label = svg.append('text').attr('x', m.left).attr('y', 16).attr('fill', '#9db4d0').attr('font-family', 'ui-monospace, monospace').attr('font-size', stage.preview ? 10 : 13);
      const plotH = height - m.top - m.bottom, plotW = width - m.left - m.right;
      let inner = 6, outer = 6, grid = false;

      function draw(): void {
        const xi = grid ? -plotH : inner;
        const yi = grid ? -plotW : inner;
        gx.call(d3.axisBottom(x).ticks(6).tickSizeInner(xi).tickSizeOuter(outer));
        gy.call(d3.axisLeft(y).ticks(5).tickSizeInner(yi).tickSizeOuter(outer));
        for (const g of [gx, gy]) g.selectAll('.tick line').attr('stroke-opacity', grid ? 0.35 : 1);
        label.text(grid ? `tickSizeInner(−plot), Outer(${outer})` : `tickSizeInner(${inner}), Outer(${outer})`);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'inner', [0, 20, 1], inner, (v) => {
          inner = v;
          grid = false;
          draw();
        });
        slider(stage.bar, 'outer', [0, 30, 1], outer, (v) => ((outer = v), draw()));
      } else {
        const seq: [number, number, boolean][] = [[6, 6, false], [14, 0, false], [0, 18, false], [6, 0, true], [6, 6, true]];
        stage.every(1400, (i) => {
          [inner, outer, grid] = seq[i % seq.length]!;
          draw();
        });
      }
    },
    { height: 380 },
  );

export default mount;
