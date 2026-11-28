// Links: linkHorizontal and linkVertical
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Node { name: string; children?: Node[] }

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
      const data: Node = { name: 'root', children: d3.range(3).map((i) => ({ name: `a${i}`, children: d3.range(i === 1 ? 4 : 2).map((j) => ({ name: `b${i}${j}`, children: j === 0 ? [{ name: 'leaf' }, { name: 'leaf' }] : undefined })) })) };
      const half = width / 2;
      const pad = 18;
      const panels = [
        { name: 'linkHorizontal()', link: d3.linkHorizontal<d3.HierarchyPointLink<Node>, d3.HierarchyPointNode<Node>>().x((d) => d.y).y((d) => d.x), size: [height - 2 * pad - 14, half - 2 * pad], dx: 0 },
        { name: 'linkVertical()', link: d3.linkVertical<d3.HierarchyPointLink<Node>, d3.HierarchyPointNode<Node>>().x((d) => d.x).y((d) => d.y), size: [half - 2 * pad, height - 2 * pad - 14], dx: half },
      ];
      const color = d3.scaleOrdinal([0, 1, 2, 3], ['#4cc9f0', '#80ed99', '#ffd60a', '#f72585']);
      panels.forEach((p, k) => {
        const root = d3.tree<Node>().size(p.size as [number, number])(d3.hierarchy(data));
        const g = svg.append('g').attr('transform', `translate(${p.dx + pad},${pad + 14})`);
        svg.append('text').attr('x', p.dx + 10).attr('y', 14).attr('fill', '#9aa3b2').attr('font-size', 11).text(p.name);
        const links = g.append('g').attr('fill', 'none').attr('stroke-width', 2).selectAll('path').data(root.links()).join('path').attr('stroke', (d) => color(d.target.depth)).attr('d', p.link as never);
        links.attr('stroke-dasharray', function () { const l = (this as SVGPathElement).getTotalLength(); return `${l} ${l}`; }).attr('stroke-dashoffset', function () { return (this as SVGPathElement).getTotalLength(); })
          .transition().delay((d) => d.target.depth * 300).duration(900).attr('stroke-dashoffset', 0);
        const nodes = g.append('g').selectAll('circle').data(root.descendants()).join('circle').attr('r', 4.5).attr('fill', (d) => color(d.depth)).attr('stroke', '#111');
        nodes.attr('cx', (d) => (k === 0 ? d.y : d.x)).attr('cy', (d) => (k === 0 ? d.x : d.y));
      });
    },
    { height: 360 },
  );

export default mount;
