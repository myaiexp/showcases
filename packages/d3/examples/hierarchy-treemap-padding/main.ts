// A nested treemap with inner, outer and top padding
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider, toggle } from '../../shared/controls.ts';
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
      const g = svg.append('g').attr('transform', 'translate(0,20)');
      const label = svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const p = { inner: 2, outer: 3, top: stage.preview ? 0 : 14, round: true };

      function draw(): void {
        const root = d3.treemap<O>().size([width, height - 20]).paddingInner(p.inner).paddingOuter(p.outer).paddingTop((d) => (d.depth === 1 ? p.top : 0)).round(p.round)(base.copy().sum((d) => d.size ?? 0).sort((a, b) => d3.descending(a.value, b.value)));
        label.text(`paddingInner(${p.inner}) paddingOuter(${p.outer}) paddingTop(${p.top}) round(${p.round})`);
        const nodes = root.descendants().filter((d) => d.depth > 0);
        const cell = g.selectAll<SVGGElement, d3.HierarchyRectangularNode<O>>('g').data(nodes, (d) => d.ancestors().map((a) => a.data.name).join('/')).join((e) => {
          const n = e.append('g');
          n.append('rect');
          n.append('text').attr('x', 3).attr('y', 11).attr('font-size', 10).attr('pointer-events', 'none');
          return n;
        });
        cell.attr('transform', (d) => `translate(${d.x0},${d.y0})`);
        cell.select('rect').attr('width', (d) => Math.max(0, d.x1 - d.x0)).attr('height', (d) => Math.max(0, d.y1 - d.y0)).attr('fill', (d) => moduleColor(d)).attr('fill-opacity', (d) => (d.children ? 0.28 : 0.85)).attr('stroke', (d) => (d.depth === 1 ? moduleColor(d) : 'none'));
        cell.select('text').attr('fill', '#e8eef7').attr('display', (d) => (!stage.preview && d.depth === 1 && d.x1 - d.x0 > 60 && p.top > 8 ? null : 'none')).text((d) => d.data.name);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'paddingInner', [0, 12, 1], p.inner, (v) => ((p.inner = v), draw()));
        slider(stage.bar, 'paddingOuter', [0, 12, 1], p.outer, (v) => ((p.outer = v), draw()));
        slider(stage.bar, 'paddingTop', [0, 24, 1], p.top, (v) => ((p.top = v), draw()));
        toggle(stage.bar, 'round', p.round, (v) => ((p.round = v), draw()));
      } else {
        stage.every(1200, (i) => {
          p.inner = [2, 6, 0, 3][i % 4]!;
          p.outer = [3, 8, 0, 5][i % 4]!;
          draw();
        });
      }
    },
    { height: 520 },
  );

export default mount;
