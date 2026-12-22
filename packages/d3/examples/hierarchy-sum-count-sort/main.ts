// d3.hierarchy of the API outline: bars for the modules, valued by sum or count
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { apiOutline } from '../../shared/api.ts';
import { moduleColor } from '../../shared/a-hier-data.ts';
import { createStage } from '../../shared/stage.ts';

const values = ['sum: symbols', 'count: leaves'] as const;
const orders = ['value ↓', 'name', 'height ↓', 'document order'] as const;
type Value = (typeof values)[number];
type Order = (typeof orders)[number];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const m = { top: 24, right: 10, bottom: 4, left: stage.preview ? 4 : 120 };
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const root = d3.hierarchy(apiOutline());
      const label = svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const g = svg.append('g');
      let value: Value = 'sum: symbols', order: Order = 'value ↓';

      function draw(): void {
        const r = root.copy();
        value === 'sum: symbols' ? r.sum((d) => d.size ?? 0) : r.count();
        // sort() orders every node's children; the modules are the root's children.
        if (order === 'value ↓') r.sort((a, b) => d3.descending(a.value, b.value));
        else if (order === 'name') r.sort((a, b) => d3.ascending(a.data.name, b.data.name));
        else if (order === 'height ↓') r.sort((a, b) => d3.descending(a.height, b.height) || d3.descending(a.value, b.value));
        const mods = r.children!;
        const y = d3.scaleBand(mods.map((d) => d.data.name), [m.top, height - m.bottom]).padding(0.12);
        const x = d3.scaleLinear([0, d3.max(mods, (d) => d.value)!], [m.left, width - m.right]);
        label.text(`${value === 'sum: symbols' ? 'node.sum(d => d.size)' : 'node.count()'} · sort ${order}`);
        g.selectAll<SVGGElement, d3.HierarchyNode<ReturnType<typeof apiOutline>>>('g').data(mods, (d) => d.data.name).join((e) => {
          const gg = e.append('g').attr('transform', (d) => `translate(0,${y(d.data.name)})`);
          gg.append('rect').attr('x', m.left).attr('height', y.bandwidth()).attr('width', 0).attr('fill', (d) => moduleColor(d));
          gg.append('text').attr('x', m.left - 5).attr('y', y.bandwidth() / 2).attr('dy', '0.35em').attr('text-anchor', 'end').attr('fill', 'currentColor').attr('font-size', Math.min(11, y.bandwidth() + 1)).attr('display', stage.preview ? 'none' : null).text((d) => d.data.name);
          return gg;
        })
          .transition().duration(700).attr('transform', (d) => `translate(0,${y(d.data.name)})`).select('rect').attr('width', (d) => x(d.value!) - m.left);
      }
      draw();
      if (stage.bar) {
        select(stage.bar, 'value', values, value, (v) => ((value = v), draw()));
        select(stage.bar, 'sort', orders, order, (v) => ((order = v), draw()));
      } else {
        stage.every(1700, (i) => {
          value = values[Math.floor(i / 4) % 2]!;
          order = orders[i % 4]!;
          draw();
        });
      }
    },
    { height: 560 },
  );

export default mount;
