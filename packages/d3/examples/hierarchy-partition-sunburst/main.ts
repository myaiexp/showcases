// d3.partition with x as angle and y as radius, drawn by d3.arc
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { apiTree, type ApiNode } from '../../shared/api.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const R = Math.min(width, height) / 2 - 4;
      const data = d3.hierarchy(apiTree()).sum((d) => (d.kind === 'symbol' ? 1 : 0)).sort((a, b) => d3.descending(a.value, b.value));
      const root = d3.partition<ApiNode>().size([2 * Math.PI, 4])(data);
      const mods = data.children!.map((c) => c.data.name);
      const color = d3.scaleOrdinal(d3.quantize(d3.interpolateRainbow, mods.length + 1)).domain(mods);
      const ring = R / 4;
      const arc = d3.arc<d3.HierarchyRectangularNode<ApiNode>>().startAngle((d) => d.x0).endAngle((d) => d.x1).padAngle((d) => Math.min((d.x1 - d.x0) / 2, 0.004)).innerRadius((d) => d.y0 * ring).outerRadius((d) => d.y1 * ring - 1);
      const nodes = root.descendants().filter((d) => d.depth > 0 && d.x1 - d.x0 > 0.0015);
      const paths = svg.append('g').selectAll('path').data(nodes).join('path').attr('d', (d) => arc(d)).attr('fill', (d) => color(d.ancestors().at(-2)!.data.name)).attr('fill-opacity', (d) => 1 - (d.depth - 1) * 0.22);
      const title = svg.append('text').attr('text-anchor', 'middle').attr('fill', '#e8eef7').attr('font-size', stage.preview ? 11 : 15).attr('font-weight', 600).attr('y', -2);
      const sub = svg.append('text').attr('text-anchor', 'middle').attr('fill', '#9db4d0').attr('font-size', stage.preview ? 9 : 12).attr('y', stage.preview ? 11 : 16);

      function focus(d: d3.HierarchyRectangularNode<ApiNode> | null): void {
        const set = d ? new Set(d.ancestors()) : null;
        paths.attr('opacity', (n) => (!set || set.has(n) ? 1 : 0.25));
        title.text(d ? d.data.name.slice(0, 18) : 'd3');
        sub.text(d ? `${d.value} symbols` : `${root.value} symbols`);
      }
      focus(null);
      paths.on('pointerenter', (_, d) => focus(d)).on('pointerleave', () => focus(null));
      if (stage.preview) {
        const modsNodes = root.children!;
        stage.every(1100, (i) => focus(modsNodes[i % modsNodes.length]!));
      }
    },
    { height: 520 },
  );

export default mount;
