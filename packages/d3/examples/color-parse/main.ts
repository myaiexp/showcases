// d3.color() on a list of specifiers, or on whatever is typed in the full view
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const samples = ['rebeccapurple', '#ff7f50', '#0f8c', 'rgb(40, 180, 120)', 'rgba(255, 99, 71, 0.4)', 'hsl(210, 70%, 50%)', 'hsla(48, 100%, 50%, 0.6)', 'rgb(110% 0% 0%)', 'not-a-colour'];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const fs = stage.preview ? 11 : 14;
      const swatch = svg.append('rect').attr('x', 10).attr('y', 36).attr('width', stage.preview ? 90 : 150).attr('height', height - 56).attr('rx', 8);
      const spec = svg.append('text').attr('x', 10).attr('y', 22).attr('fill', '#e9c46a').attr('font-size', stage.preview ? 10 : fs + 2).attr('font-family', 'ui-monospace, monospace');
      const out = svg.append('g').attr('font-family', 'ui-monospace, monospace').attr('font-size', fs).attr('fill', '#c9d3e0').attr('transform', `translate(${stage.preview ? 112 : 176},56)`);
      const rows = out.selectAll('text').data(d3.range(7)).join('text').attr('y', (i) => i * fs * 1.7);

      function show(s: string): void {
        const c = d3.color(s);
        spec.text(`d3.color(${JSON.stringify(s)})`);
        swatch.attr('fill', c ? c.formatRgb() : 'none').attr('stroke', c ? 'none' : '#e76f51').attr('stroke-dasharray', c ? null : '5 4');
        const lines = c
          ? [`${c instanceof d3.rgb ? 'rgb' : 'hsl'} object`, c.formatRgb(), c.formatHex(), c.formatHsl().replace(/(\d+\.\d)\d+/g, '$1'), `opacity ${c.opacity}`, `displayable ${c.displayable()}`, `rgb().r ${c.rgb().r}`]
          : ['null', 'the specifier is not a CSS colour', '', '', '', '', ''];
        rows.text((i) => lines[i]!);
      }
      let i = 0;
      show(samples[0]!);
      if (stage.preview) stage.every(1300, () => show(samples[++i % samples.length]!));
      if (stage.bar) {
        const input = document.createElement('input');
        input.type = 'text';
        input.value = samples[0]!;
        input.size = 26;
        input.addEventListener('input', () => show(input.value));
        const label = document.createElement('label');
        label.append('specifier', input);
        stage.bar.append(label);
      }
    },
    { height: 300 },
  );

export default mount;
