// Sorting a selection
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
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
      const rand = d3.randomUniform.source(d3.randomLcg(18))(5, 100);
      const names = ['Ash', 'Birch', 'Cedar', 'Elm', 'Fir', 'Hazel', 'Larch', 'Maple', 'Oak', 'Pine', 'Rowan', 'Yew'];
      const data = names.slice(0, stage.preview ? 8 : 12).map((name) => ({ name, value: rand() }));
      const x = d3.scaleLinear([0, 100], [64, width - 14]);
      const rowH = (height - 14) / data.length;
      const color = d3.scaleSequential(d3.interpolateYlGnBu).domain([0, 110]);
      const g = svg.selectAll('g').data(data, (d) => (d as (typeof data)[number]).name).join('g').attr('transform', (_, i) => `translate(0,${6 + i * rowH})`);
      g.append('rect').attr('x', 64).attr('height', rowH - 3).attr('rx', 3).attr('width', (d) => x(d.value) - 64).attr('fill', (d) => color(d.value));
      g.append('text').attr('x', 58).attr('y', (rowH - 3) / 2).attr('dy', '0.35em').attr('text-anchor', 'end').attr('fill', 'currentColor').attr('font-size', Math.min(12, rowH)).text((d) => d.name);
      g.append('text').attr('x', (d) => x(d.value) - 4).attr('y', (rowH - 3) / 2).attr('dy', '0.35em').attr('text-anchor', 'end').attr('fill', '#111').attr('font-size', Math.min(11, rowH - 2)).text((d) => d.value.toFixed(0));

      const orders: Record<string, (a: (typeof data)[number], b: (typeof data)[number]) => number> = {
        'd3.ascending(a.value, b.value)': (a, b) => d3.ascending(a.value, b.value),
        'd3.descending(a.value, b.value)': (a, b) => d3.descending(a.value, b.value),
        'd3.ascending(a.name, b.name)': (a, b) => d3.ascending(a.name, b.name),
        'd3.descending(a.name, b.name)': (a, b) => d3.descending(a.name, b.name),
      };
      const keys = Object.keys(orders);
      const label = svg.append('text').attr('x', width - 14).attr('y', stage.preview ? 12 : height - 18).attr('text-anchor', 'end').attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      function go(key: string): void {
        g.sort(orders[key]!).order().transition().duration(800).attr('transform', (_, i) => `translate(0,${6 + i * rowH})`);
        label.text(`sort(${key})`);
      }
      if (stage.bar) select(stage.bar, 'comparator', keys, keys[0]!, go);
      go(keys[0]!);
      if (stage.preview) stage.every(1700, (i) => go(keys[i % keys.length]!));
    },
    { height: 400 },
  );

export default mount;
