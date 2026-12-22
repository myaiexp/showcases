// A domain, its ticks for a count, and the niced domain, on one number line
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
      const m = 16;
      const fs = stage.preview ? 10 : 13;
      const label = svg.append('text').attr('x', m).attr('y', 17).attr('fill', '#e8eef7').attr('font-size', fs).attr('font-family', 'ui-monospace, monospace');
      const note = svg.append('text').attr('x', m).attr('y', height - 10).attr('fill', '#9db4d0').attr('font-size', fs).attr('font-family', 'ui-monospace, monospace');
      const layer = svg.append('g');
      let a = 0.37, b = 7.8, count = 6;

      function draw(): void {
        const [lo, hi] = d3.nice(a, b, count);
        const span = hi - lo;
        const x = d3.scaleLinear([lo - span * 0.05, hi + span * 0.05], [m, width - m]);
        const ticks = d3.ticks(a, b, count);
        const step = d3.tickStep(a, b, count);
        const y0 = height * 0.5;
        layer.selectAll('*').remove();
        layer.append('rect').attr('x', x(lo)).attr('width', x(hi) - x(lo)).attr('y', y0 - 22).attr('height', 44).attr('fill', '#4cc9a0').attr('fill-opacity', 0.12).attr('stroke', '#4cc9a0').attr('stroke-dasharray', '4 3');
        layer.append('rect').attr('x', x(a)).attr('width', x(b) - x(a)).attr('y', y0 - 8).attr('height', 16).attr('fill', '#4c9be8').attr('fill-opacity', 0.55);
        layer.append('g').attr('transform', `translate(0,${y0 + 22})`).call(d3.axisBottom(x).tickValues(ticks).tickFormat(d3.format('~g')).tickSizeOuter(0));
        for (const [v, c, dy] of [[a, '#4c9be8', -30], [b, '#4c9be8', -30], [lo, '#4cc9a0', 38], [hi, '#4cc9a0', 38]] as const) {
          layer.append('text').attr('x', x(v)).attr('y', y0 + dy + (dy > 0 ? 40 : 0)).attr('text-anchor', 'middle').attr('fill', c).attr('font-size', fs - 1).text(v.toFixed(2).replace(/\.?0+$/, ''));
        }
        label.text(`ticks(${a.toFixed(2)}, ${b.toFixed(2)}, ${count}) → ${ticks.length} · tickStep ${step}`);
        note.text(`d3.nice → [${lo}, ${hi}]  (blue: raw, green: niced)`);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'start', [-20, 20, 0.01], a, (v) => ((a = v), draw()));
        slider(stage.bar, 'stop', [-20, 200, 0.01], b, (v) => ((b = v), draw()));
        slider(stage.bar, 'count', [1, 20, 1], count, (v) => ((count = v), draw()));
      } else {
        stage.own(d3.timer((ms) => {
          a = Math.sin(ms / 2100) * 4;
          b = 8 + 6 * Math.sin(ms / 1400) + a;
          count = Math.round(6 + 4 * Math.sin(ms / 2600));
          draw();
        }));
      }
    },
    { height: 300 },
  );

export default mount;
