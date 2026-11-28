// Radial scale: circular bar chart
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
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
      const rand = d3.randomUniform.source(d3.randomLcg(2))(10, 100);
      const months = d3.range(36);
      const values = months.map(() => rand());
      const inner = 18;
      const outer = Math.min(width, height) / 2 - 10;
      const angle = d3.scaleBand(months.map(String), [0, 2 * Math.PI]).paddingInner(0.12);
      const radial = d3.scaleRadial([0, 100], [inner, outer]);
      const linear = d3.scaleLinear([0, 100], [inner, outer]);
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, 36]);
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
      const note = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text('');
      const bars = g.selectAll('path').data(months).join('path').attr('fill', (d) => color(d));
      const rings = g.append('g').attr('fill', 'none').attr('stroke', '#ffffff25');

      function draw(useRadial: boolean): void {
        const r = useRadial ? radial : linear;
        const arc = d3.arc<number>().innerRadius(inner).outerRadius((d) => r(values[d]!)).startAngle((d) => angle(String(d)) ?? 0).endAngle((d) => (angle(String(d)) ?? 0) + angle.bandwidth()).padAngle(0.01).padRadius(inner);
        bars.transition().duration(800).attr('d', (d) => arc(d));
        rings.selectAll('circle').data([25, 50, 75, 100]).join('circle').transition().duration(800).attr('r', (d) => r(d));
        note.text(useRadial ? 'scaleRadial: area ∝ value' : 'scaleLinear: radius ∝ value');
      }
      let on = true;
      if (stage.bar) toggle(stage.bar, 'scaleRadial', true, (v) => draw((on = v)));
      draw(on);
      if (stage.preview) stage.every(2000, () => draw((on = !on)));
    },
    { height: 440 },
  );

export default mount;
