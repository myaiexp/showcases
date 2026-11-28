// Same hsl lightness, very different lab lightness: bars of lab.l with gray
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
      const m = { l: 8, r: 8, t: 26, b: 40 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const n = 12;
      const x = d3.scaleBand(d3.range(n), [m.l, width - m.r]).padding(0.12);
      const y = d3.scaleLinear([0, 100], [height - m.b, m.t]);
      let hslL = 0.5;
      const title = svg.append('text').attr('x', m.l).attr('y', 16).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const bar = svg.append('g').selectAll('rect').data(d3.range(n)).join('rect').attr('x', (i) => x(i)!).attr('width', x.bandwidth()).attr('rx', 2);
      const chip = svg.append('g').selectAll('rect').data(d3.range(n)).join('rect').attr('x', (i) => x(i)!).attr('width', x.bandwidth()).attr('y', height - m.b + 4).attr('height', 12).attr('rx', 2);
      const gray = svg.append('g').selectAll('rect').data(d3.range(n)).join('rect').attr('x', (i) => x(i)!).attr('width', x.bandwidth()).attr('y', height - m.b + 18).attr('height', 12).attr('rx', 2);
      svg.append('g').attr('transform', `translate(${m.l},0)`).append('line').attr('x1', 0).attr('x2', width - m.l - m.r).attr('y1', y(100)).attr('y2', y(100)).attr('stroke', '#2c3d55');

      function draw(): void {
        const colors = d3.range(n).map((i) => d3.hsl((i / n) * 360, 1, hslL));
        const L = colors.map((c) => d3.lab(c).l);
        title.text(`hsl(h, 1, ${hslL.toFixed(2)}) → lab.l ${d3.min(L)!.toFixed(0)}–${d3.max(L)!.toFixed(0)}`);
        bar.attr('fill', (i) => colors[i]!.formatHex()).transition().duration(400).attr('y', (i) => y(L[i]!)).attr('height', (i) => y(0) - y(L[i]!));
        chip.attr('fill', (i) => colors[i]!.formatHex());
        gray.attr('fill', (i) => d3.gray(L[i]!).formatHex());
      }
      draw();
      if (stage.bar) slider(stage.bar, 'hsl lightness', [0.1, 0.9, 0.01], hslL, (v) => ((hslL = v), draw()));
      else stage.every(1400, (i) => ((hslL = [0.5, 0.35, 0.7, 0.2][i % 4]!), draw()));
    },
    { height: 360 },
  );

export default mount;
