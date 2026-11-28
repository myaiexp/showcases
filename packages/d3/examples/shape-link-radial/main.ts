// Links: linkRadial and link with a curve
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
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
      const make = (depth: number): Node => ({ name: 'n', children: depth ? d3.range(depth === 3 ? 5 : 3).map(() => make(depth - 1)) : undefined });
      const R = Math.min(width, height) / 2 - 12;
      const root = d3.tree<Node>().size([2 * Math.PI, R]).separation((a, b) => (a.parent === b.parent ? 1 : 2) / a.depth)(d3.hierarchy(make(3)));
      const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);
      const color = d3.scaleSequential(d3.interpolateSinebow).domain([0, 2 * Math.PI]);
      const paths = g.append('g').attr('fill', 'none').attr('stroke-opacity', 0.8).selectAll('path').data(root.links()).join('path').attr('stroke', (d) => color(d.target.x));
      const dots = g.append('g').selectAll('circle').data(root.descendants()).join('circle').attr('r', 3).attr('fill', '#fff');
      const label = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#fff').attr('font-family', 'monospace').attr('font-size', 11);
      const kinds: Record<string, () => (d: d3.HierarchyPointLink<Node>) => string | null> = {
        'linkRadial()': () => d3.linkRadial<d3.HierarchyPointLink<Node>, d3.HierarchyPointNode<Node>>().angle((d) => d.x).radius((d) => d.y),
        'link(curveBumpX) · cartesian': () => d3.link<d3.HierarchyPointLink<Node>, d3.HierarchyPointNode<Node>>(d3.curveBumpX).x((d) => Math.cos(d.x - Math.PI / 2) * d.y).y((d) => Math.sin(d.x - Math.PI / 2) * d.y) as never,
        'link(curveBasis) · cartesian': () => d3.link<d3.HierarchyPointLink<Node>, d3.HierarchyPointNode<Node>>(d3.curveBasis).x((d) => Math.cos(d.x - Math.PI / 2) * d.y).y((d) => Math.sin(d.x - Math.PI / 2) * d.y) as never,
      };
      const names = Object.keys(kinds);
      function draw(name: string): void {
        paths.transition().duration(600).attr('d', kinds[name]!() as never);
        label.text(name);
      }
      dots.attr('cx', (d) => Math.cos(d.x - Math.PI / 2) * d.y).attr('cy', (d) => Math.sin(d.x - Math.PI / 2) * d.y);
      if (stage.bar) select(stage.bar, 'generator', names, names[0]!, draw);
      draw(names[0]!);
      if (stage.preview) stage.every(1800, (i) => draw(names[i % names.length]!));
      stage.own(d3.timer((t) => g.attr('transform', `translate(${width / 2},${height / 2}) rotate(${t / 150})`)));
    },
    { height: 440 },
  );

export default mount;
