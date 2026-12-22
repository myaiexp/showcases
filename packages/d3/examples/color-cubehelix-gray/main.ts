// A cubehelix ramp with its RGB channels plotted, above a d3.gray ramp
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
      const m = { l: 10, r: 10, t: 24, b: 8 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const n = 80;
      const ramp = 22, plotH = height - m.t - m.b - 2 * ramp - 12;
      const x = d3.scaleLinear([0, 1], [m.l, width - m.r]);
      const y = d3.scaleLinear([0, 255], [m.t + plotH, m.t]);
      let hue = 300, turns = 1.5, sat = 1.1;
      const title = svg.append('text').attr('x', m.l).attr('y', 15).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const lines = ['red', 'green', 'blue'].map((c) => svg.append('path').attr('fill', 'none').attr('stroke', c === 'red' ? '#ff6b6b' : c === 'green' ? '#51d88a' : '#6ba8ff').attr('stroke-width', 2));
      const line = d3.line<number>().x((t) => x(t)).curve(d3.curveCatmullRom);
      const cell = (yy: number) => svg.append('g').selectAll('rect').data(d3.range(n)).join('rect').attr('x', (i) => x(i / n)).attr('width', (x(1) - x(0)) / n + 0.6).attr('y', yy).attr('height', ramp);
      const helix = cell(m.t + plotH + 8);
      const grays = cell(m.t + plotH + 8 + ramp + 4);

      function draw(): void {
        const t = d3.range(n + 1).map((i) => i / n);
        const rgb = t.map((l) => d3.rgb(d3.cubehelix(hue + 360 * turns * l, sat, l)));
        const chans = [(c: d3.RGBColor) => c.r, (c: d3.RGBColor) => c.g, (c: d3.RGBColor) => c.b];
        lines.forEach((p, k) => p.attr('d', line.y((l) => y(chans[k]!(rgb[Math.round(l * n)]!)))(t)));
        helix.attr('fill', (i) => rgb[i]!.formatHex());
        grays.attr('fill', (i) => d3.gray((i / n) * 100).formatHex());
        title.text(stage.preview ? 'cubehelix(h, s, l)' : `cubehelix(${Math.round(hue)} + 360·${turns.toFixed(2)}·l, ${sat.toFixed(2)}, l)`);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'start hue', [0, 360, 1], hue, (v) => ((hue = v), draw()));
        slider(stage.bar, 'turns', [-3, 3, 0.05], turns, (v) => ((turns = v), draw()));
        slider(stage.bar, 'saturation', [0, 2, 0.05], sat, (v) => ((sat = v), draw()));
      } else {
        stage.own(d3.timer((ms) => {
          hue = (ms / 20) % 360;
          turns = 1.5 + Math.sin(ms / 1800);
          draw();
        }));
      }
    },
    { height: 400 },
  );

export default mount;
