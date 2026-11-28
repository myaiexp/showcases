// A grid of base colours stepped with color.darker and color.brighter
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
      const bases = d3.schemeTableau10.slice(0, stage.preview ? 5 : 8);
      const steps = d3.range(-3, 4); // negative = darker, positive = brighter
      const label = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const top = 24;
      const cw = (width - 16) / steps.length, ch = (height - top - 8) / bases.length;
      const cells = svg.append('g').selectAll('g').data(bases).join('g').attr('transform', (_, i) => `translate(8,${top + i * ch})`);
      const rects = cells.selectAll('rect').data((b) => steps.map((k) => ({ b, k }))).join('rect').attr('x', (d) => (d.k + 3) * cw).attr('width', cw - 2).attr('height', ch - 2).attr('rx', 3);
      const texts = cells.selectAll('text').data((b) => steps.map((k) => ({ b, k }))).join('text').attr('x', (d) => (d.k + 3) * cw + cw / 2).attr('y', ch / 2 + 3).attr('text-anchor', 'middle').attr('font-size', 10).attr('font-family', 'ui-monospace, monospace');
      if (stage.preview) texts.attr('display', 'none');

      let size = 1;
      function draw(): void {
        const f = (d: { b: string; k: number }) => (d.k < 0 ? d3.color(d.b)!.darker(-d.k * size) : d3.color(d.b)!.brighter(d.k * size));
        label.text(`darker(k·${size.toFixed(2)})  ←  base  →  brighter(k·${size.toFixed(2)})`);
        rects.transition().duration(300).attr('fill', (d) => f(d).formatHex());
        texts.text((d) => f(d).formatHex()).attr('fill', (d) => (d3.lab(f(d)).l > 55 ? '#000' : '#fff'));
      }
      draw();
      if (stage.bar) slider(stage.bar, 'k step', [0.1, 2, 0.05], size, (v) => ((size = v), draw()));
      else stage.every(900, (i) => ((size = 0.3 + 0.9 * Math.abs(Math.sin(i / 3))), draw()));
    },
    { height: 440 },
  );

export default mount;
