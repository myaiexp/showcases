// Band scale: align and round
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider, toggle } from '../../shared/controls.ts';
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
      const m = 14;
      const domain = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
      // outer padding is the leftover space that align distributes before and after the bands
      const x = d3.scaleBand(domain, [m + 0.37, width - m - 0.21]).paddingInner(0.15).paddingOuter(1.4);
      svg.append('rect').attr('x', m).attr('y', 36).attr('width', width - 2 * m).attr('height', height - 56).attr('fill', '#ffffff10').attr('stroke', '#ffffff40').attr('stroke-dasharray', '4 3');
      const bars = svg.append('g').selectAll('rect').data(domain).join('rect').attr('y', 44).attr('height', height - 72).attr('rx', 2).attr('fill', (_, i) => d3.interpolateTurbo(0.15 + i * 0.11));
      const labels = svg.append('g').selectAll('text').data(domain).join('text').attr('y', height - 6).attr('text-anchor', 'middle').attr('fill', 'currentColor').attr('font-size', 10).text((d) => d);
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');

      function draw(align: number, round: boolean): void {
        x.align(align).round(round);
        bars.attr('x', (d) => x(d) ?? 0).attr('width', x.bandwidth());
        labels.attr('x', (d) => (x(d) ?? 0) + x.bandwidth() / 2);
        note.text(`align(${align.toFixed(2)}) · round(${round}) · x = ${(x(domain[0]!) ?? 0).toFixed(2)}`);
      }
      let align = 0.5;
      let round = false;
      if (stage.bar) {
        slider(stage.bar, 'align', [0, 1, 0.05], align, (v) => draw((align = v), round));
        toggle(stage.bar, 'round', round, (v) => draw(align, (round = v)));
        draw(align, round);
      } else stage.own(d3.timer((t) => draw(0.5 + 0.5 * Math.sin(t / 700), Math.floor(t / 4000) % 2 === 1)));
    },
    { height: 240 },
  );

export default mount;
