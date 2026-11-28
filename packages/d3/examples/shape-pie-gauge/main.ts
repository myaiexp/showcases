// Pie: startAngle and endAngle for a gauge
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
      const R = Math.min(width / 2 - 16, height - 40);
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height - 26})`);
      // the half circle: -90° to +90°, from the left to the right
      const pie = d3.pie<number>().sort(null).startAngle(-Math.PI / 2).endAngle(Math.PI / 2).padAngle(0.03);
      const arc = d3.arc<d3.PieArcDatum<number>>().innerRadius(R * 0.68).outerRadius(R).cornerRadius(8);
      const color = d3.scaleSequential(d3.interpolateRdYlGn).domain([0, 100]);
      const track = g.append('path').attr('fill', '#ffffff14').attr('d', d3.arc()({ innerRadius: R * 0.68, outerRadius: R, startAngle: -Math.PI / 2, endAngle: Math.PI / 2, cornerRadius: 8 } as never));
      void track;
      const bar = g.append('path');
      const needle = g.append('g');
      needle.append('line').attr('y2', -R * 0.62).attr('stroke', '#fff').attr('stroke-width', 3).attr('stroke-linecap', 'round');
      needle.append('circle').attr('r', 7).attr('fill', '#fff');
      const text = g.append('text').attr('text-anchor', 'middle').attr('y', -R * 0.2).attr('fill', '#fff').attr('font-size', Math.min(36, R / 3)).attr('font-weight', 700);
      const label = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#9aa3b2').attr('font-size', 11).text('pie().startAngle(-π/2).endAngle(π/2)');

      function draw(value: number): void {
        const [reading] = pie([value, 100 - value]);
        bar.attr('d', arc(reading!)).attr('fill', color(value));
        needle.attr('transform', `rotate(${(reading!.endAngle * 180) / Math.PI})`);
        text.text(`${value.toFixed(0)}%`);
      }
      if (stage.bar) {
        slider(stage.bar, 'value', [0, 100, 1], 62, draw);
        draw(62);
        void label;
      } else stage.own(d3.timer((t) => draw(50 + 42 * Math.sin(t / 900))));
    },
    { height: 300 },
  );

export default mount;
