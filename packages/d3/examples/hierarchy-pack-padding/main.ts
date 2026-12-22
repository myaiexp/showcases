// d3.pack over the outline; padding and fixed radius are adjustable
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { apiOutline } from '../../shared/api.ts';
import { moduleColor } from '../../shared/a-hier-data.ts';
import { createStage } from '../../shared/stage.ts';

type O = ReturnType<typeof apiOutline>;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const base = d3.hierarchy(apiOutline()).sum((d) => d.size ?? 0).sort((a, b) => d3.descending(a.value, b.value));
      const g = svg.append('g');
      const label = svg.append('text').attr('x', 8).attr('y', 15).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let padding = 3, fixed = false;

      function draw(): void {
        const pack = d3.pack<O>().size([width - 4, height - 24]).padding(padding);
        if (fixed) pack.radius(() => (stage.preview ? 3 : 8));
        const root = pack(base.copy().sum((d) => d.size ?? 0).sort((a, b) => d3.descending(a.value, b.value)));
        label.text(`pack().padding(${padding})${fixed ? '.radius(() => 8)' : ''}`);
        g.attr('transform', 'translate(2,22)');
        g.selectAll<SVGCircleElement, d3.HierarchyCircularNode<O>>('circle').data(root.descendants().filter((d) => d.depth > 0), (d) => d.ancestors().map((a) => a.data.name).join('/')).join(
          (e) => e.append('circle').attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', 0),
        )
          .attr('fill', (d) => moduleColor(d)).attr('fill-opacity', (d) => (d.children ? 0.18 : 0.8)).attr('stroke', (d) => (d.children ? moduleColor(d) : 'none')).attr('stroke-opacity', 0.6)
          .transition().duration(500).attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', (d) => d.r);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'padding', [0, 20, 1], padding, (v) => ((padding = v), draw()));
        select(stage.bar, 'radius', ['by value', 'fixed 8'] as const, 'by value', (v) => ((fixed = v === 'fixed 8'), draw()));
      } else {
        stage.every(1500, (i) => {
          padding = [3, 12, 0, 6][i % 4]!;
          fixed = i % 8 >= 6;
          draw();
        });
      }
    },
    { height: 520 },
  );

export default mount;
