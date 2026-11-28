// d3.dispatch as an event bus
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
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
      const names = ['Alder', 'Birch', 'Cedar', 'Dogwood', 'Elm', 'Fir'];
      const random = d3.randomUniform.source(d3.randomLcg(77))(10, 100);
      const data = names.map((name) => ({ name, a: random(), b: random() }));
      const color = d3.scaleOrdinal(names, d3.schemeTableau10);
      const bus = d3.dispatch('highlight');
      const third = width / 3;
      // view 1: bars
      const x1 = d3.scaleBand(names, [14, third - 10]).padding(0.2);
      const y1 = d3.scaleLinear([0, 100], [height - 40, 30]);
      const bars = svg.append('g').selectAll('rect').data(data).join('rect').attr('x', (d) => x1(d.name)!).attr('width', x1.bandwidth()).attr('y', (d) => y1(d.a)).attr('height', (d) => y1(0) - y1(d.a)).attr('fill', (d) => color(d.name));
      // view 2: scatter
      const x2 = d3.scaleLinear([0, 110], [third + 14, 2 * third - 10]);
      const y2 = d3.scaleLinear([0, 110], [height - 40, 30]);
      const dots = svg.append('g').selectAll('circle').data(data).join('circle').attr('cx', (d) => x2(d.a)).attr('cy', (d) => y2(d.b)).attr('r', 9).attr('fill', (d) => color(d.name));
      // view 3: donut
      const R = Math.min(third / 2 - 14, height / 2 - 40);
      const arc = d3.arc<d3.PieArcDatum<(typeof data)[number]>>().innerRadius(R * 0.55).outerRadius(R).padAngle(0.03);
      const slices = svg.append('g').attr('transform', `translate(${2.5 * third},${height / 2 + 6})`).selectAll('path').data(d3.pie<(typeof data)[number]>().value((d) => d.b).sort(null)(data)).join('path').attr('d', (d) => arc(d)).attr('fill', (d) => color(d.data.name));
      const label = svg.append('text').attr('x', 10).attr('y', 16).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 12);
      bars.on('pointerenter', (_, d) => bus.call('highlight', {}, d.name)).on('pointerleave', () => bus.call('highlight', {}, null));
      dots.on('pointerenter', (_, d) => bus.call('highlight', {}, d.name)).on('pointerleave', () => bus.call('highlight', {}, null));
      slices.on('pointerenter', (_, d) => bus.call('highlight', {}, d.data.name)).on('pointerleave', () => bus.call('highlight', {}, null));
      // each view only listens; none refers to another
      bus.on('highlight.bars', (name: string | null) => bars.attr('opacity', (d) => (!name || d.name === name ? 1 : 0.25)));
      bus.on('highlight.dots', (name: string | null) => dots.attr('opacity', (d) => (!name || d.name === name ? 1 : 0.25)).attr('r', (d) => (d.name === name ? 13 : 9)));
      bus.on('highlight.slices', (name: string | null) => slices.attr('opacity', (d) => (!name || d.data.name === name ? 1 : 0.25)));
      bus.on('highlight.label', (name: string | null) => label.text(name ? `highlight: ${name}` : 'dispatch("highlight")'));
      bus.call('highlight', {}, null);
      if (stage.preview) {
        const g = stage.ghost();
        const nodes = bars.nodes() as SVGRectElement[];
        stage.every(1100, (i) => {
          const k = i % names.length;
          g.hover(nodes[k]!, x1(names[k]!)! + x1.bandwidth() / 2, y1(data[k]!.a) + 10);
        });
      }
    },
    { height: 300 },
  );

export default mount;
