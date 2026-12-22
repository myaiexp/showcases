// d3.hierarchy(apiOutline()) flattened into nodes and links for a force layout
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { apiOutline } from '../../shared/api.ts';
import { createStage } from '../../shared/stage.ts';

type N = d3.HierarchyNode<ReturnType<typeof apiOutline>> & d3.SimulationNodeDatum;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const root = d3.hierarchy(apiOutline()).sum((d) => d.size ?? 0);
      const nodes = root.descendants() as N[];
      const links = root.links();
      const module = (d: N): string => d.ancestors().at(-2)?.data.name ?? 'd3';
      const color = d3.scaleOrdinal(d3.schemeTableau10).domain(root.children!.map((c) => c.data.name));
      const r = (d: N): number => (d.depth === 0 ? 12 : 2 + Math.sqrt(d.value ?? 1) * (d.depth === 1 ? 0.9 : 1.2));

      const link = svg.append('g').attr('stroke', '#566a85').attr('stroke-opacity', 0.6).selectAll('line').data(links).join('line');
      const node = svg.append('g').selectAll<SVGCircleElement, N>('circle').data(nodes).join('circle').attr('r', r).attr('fill', (d) => (d.depth === 0 ? '#fff' : color(module(d)))).attr('fill-opacity', (d) => (d.depth === 2 ? 0.6 : 0.95)).attr('stroke', '#0b0f14');
      node.append('title').text((d) => `${d.data.name} · ${d.value} symbols`);
      const label = svg.append('g').attr('font-size', stage.preview ? 0 : 10).attr('fill', 'currentColor').attr('text-anchor', 'middle').selectAll('text').data(nodes.filter((d) => d.depth === 1)).join('text').text((d) => d.data.name);

      const k = Math.min(width, height) / 250; // spacing grows with the box so the graph fills it
      const sim = stage.own(
        d3
          .forceSimulation(nodes)
          .force('link', d3.forceLink(links).distance((l) => (l.source.depth === 0 ? 60 * k : 18 * k)).strength((l) => (l.source.depth === 0 ? 0.3 : 0.9)))
          .force('charge', d3.forceManyBody<N>().strength((d) => (k * k * (d.depth === 0 ? -200 : -6 - (d.depth === 1 ? 20 : 0)))))
          .force('collide', d3.forceCollide<N>((d) => r(d) + 1))
          .force('center', d3.forceCenter(width / 2, height / 2))
          .on('tick', () => {
            link.attr('x1', (d) => (d.source as N).x!).attr('y1', (d) => (d.source as N).y!).attr('x2', (d) => (d.target as N).x!).attr('y2', (d) => (d.target as N).y!);
            node.attr('cx', (d) => d.x!).attr('cy', (d) => d.y!);
            label.attr('x', (d) => (d as N).x!).attr('y', (d) => (d as N).y! - r(d as N) - 3);
          }),
      );
      node.call(
        d3
          .drag<SVGCircleElement, N>()
          .on('start', (event, d) => {
            event.active || sim.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            event.active || sim.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          }),
      );
      if (stage.preview) stage.every(3000, () => sim.alpha(0.6).restart());
    },
    { height: 520 },
  );

export default mount;
