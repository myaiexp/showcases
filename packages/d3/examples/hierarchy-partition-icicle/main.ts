// An icicle chart from d3.partition; clicking
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { apiTree, type ApiNode } from '../../shared/api.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const data = d3.hierarchy(apiTree()).sum((d) => (d.kind === 'symbol' ? 1 : 0)).sort((a, b) => d3.descending(a.value, b.value));
      const mods = data.children!.map((c) => c.data.name);
      const color = d3.scaleOrdinal(d3.quantize(d3.interpolateRainbow, mods.length + 1)).domain(mods);
      const levels = 4;
      let pad = 1;
      let focus = data;
      const g = svg.append('g');
      const label = svg.append('text').attr('x', 8).attr('y', height - 8).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace').attr('paint-order', 'stroke').attr('stroke', '#0b0f14').attr('stroke-width', 3);

      function draw(): void {
        const root = d3.partition<ApiNode>().size([width, (height * (focus.height + 1)) / 4]).padding(pad).round(true)(focus.copy().sum((d) => (d.kind === 'symbol' ? 1 : 0)).sort((a, b) => d3.descending(a.value, b.value)));
        const nodes = root.descendants().filter((d) => d.depth < levels && (d.x1! - d.x0!) > 0.6);
        const cell = g.selectAll<SVGGElement, d3.HierarchyRectangularNode<ApiNode>>('g').data(nodes, (d) => d.ancestors().map((a) => a.data.name).join('/'));
        cell.exit().remove();
        const enter = cell.enter().append('g');
        enter.append('rect').attr('rx', 1.5).attr('cursor', 'pointer');
        enter.append('text').attr('font-size', 10).attr('pointer-events', 'none').attr('fill', '#0b0f14');
        const all = enter.merge(cell);
        all.attr('transform', (d) => `translate(${d.x0},${d.y0})`);
        all.select('rect').attr('width', (d) => d.x1! - d.x0!).attr('height', (d) => d.y1! - d.y0!).attr('fill', (d) => (d.depth === 0 && focus === data ? '#e8eef7' : color(d.ancestors().at(-2)?.data.name ?? focus.ancestors().at(-2)?.data.name ?? 'd3')));
        all.select('text').attr('x', 4).attr('y', 12).text((d) => (stage.preview || d.x1! - d.x0! < 50 ? '' : d.data.name));
        all.on('click', (_, d) => {
          const target = data.descendants().find((n) => n.data === d.data) ?? data;
          focus = target === focus ? (focus.parent ?? data) : target;
          draw();
        });
        label.text(`partition().size([w, h]).padding(${pad}) · root ${focus.data.name}`);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'padding', [0, 6, 1], pad, (v) => ((pad = v), draw()));
      else stage.every(1800, (i) => ((focus = i % 2 ? data.children![(i >> 1) % data.children!.length]! : data), draw()));
    },
    { height: 440 },
  );

export default mount;
