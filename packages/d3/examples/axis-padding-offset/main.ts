// Two axes, padding and offset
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
      const m = 24;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const x = d3.scaleLinear([0, 10], [m, width - m]);
      const small = stage.preview ? 9 : 12;
      const t1 = svg.append('text').attr('x', m).attr('y', 16).attr('fill', '#4cc9a0').attr('font-size', small).attr('font-family', 'ui-monospace, monospace');
      const g1 = svg.append('g').attr('transform', `translate(0,${height * 0.28})`).attr('color', '#4cc9a0');
      const t2 = svg.append('text').attr('x', m).attr('y', height * 0.56).attr('fill', '#e9c46a').attr('font-size', small).attr('font-family', 'ui-monospace, monospace');
      const g2 = svg.append('g').attr('transform', `translate(0,${height * 0.62})`).attr('color', '#e9c46a');
      // The offset axis is drawn twice its size around one tick, so half-pixel blur shows.
      const lens = svg.append('g');

      function draw(padding: number, offset: number): void {
        t1.text(`tickPadding(${padding})`);
        g1.call(d3.axisBottom(x).ticks(6).tickPadding(padding));
        t2.text(`offset(${offset.toFixed(1)})`);
        g2.call(d3.axisBottom(x).ticks(6).offset(offset));
        const tick = g2.select('.tick').node() as SVGGElement | null;
        lens.selectAll('*').remove();
        if (tick && !stage.preview) {
          lens.append('text').attr('x', width - m).attr('y', height * 0.56).attr('text-anchor', 'end').attr('fill', '#9db4d0').attr('font-size', 11).text(`first tick at x = ${tick.getAttribute('transform')}`);
        }
      }
      let padding = 3, offset = 0.5;
      draw(padding, offset);
      if (stage.bar) {
        slider(stage.bar, 'tickPadding', [0, 24, 1], padding, (v) => draw((padding = v), offset));
        slider(stage.bar, 'offset', [0, 3, 0.25], offset, (v) => draw(padding, (offset = v)));
      } else {
        stage.every(120, (i) => draw(Math.round(3 + 10 * (0.5 + 0.5 * Math.sin(i / 8))), 3 * (0.5 + 0.5 * Math.sin(i / 11))));
      }
    },
    { height: 300 },
  );

export default mount;
