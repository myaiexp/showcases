// D3's API index as a sunburst: partition + arc, zoomed by tweening two scale domains
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { apiOutline, apiTree, type ApiNode } from '../../shared/api.ts';
import { createStage } from '../../shared/stage.ts';

type Node = d3.HierarchyRectangularNode<ApiNode & { size?: number }>;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const R = Math.min(width, height) / 2 - 4;

      // Modules → topics → symbols (cards stop at topics). Each symbol counts one.
      const data = preview ? apiOutline() : apiTree();
      const root = d3
        .hierarchy(data)
        .sum((d) => (d.children ? 0 : ((d as { size?: number }).size ?? 1)))
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
      // partition lays the tree out in a unit square: x is the share of the circle, y the ring.
      const layout = d3.partition<ApiNode>().size([1, 1])(root) as Node;
      const nodes = layout.descendants().slice(1);

      // Zooming is two scale domains: the focused node's x-extent fills the circle, its ring moves in.
      const angle = d3.scaleLinear([0, 1], [0, 2 * Math.PI]).clamp(true);
      const radius = d3.scaleLinear([layout.y1, 1], [R * 0.18, R]).clamp(true); // focus's own ring is the hole
      const arc = d3
        .arc<Node>()
        .startAngle((d) => angle(d.x0))
        .endAngle((d) => angle(d.x1))
        .innerRadius((d) => radius(d.y0))
        .outerRadius((d) => Math.max(radius(d.y0), radius(d.y1) - 1))
        .padAngle(0.002)
        .padRadius(R);

      const modules = root.children?.map((d) => d.data.name) ?? [];
      const hue = d3.scaleOrdinal(modules, d3.quantize(d3.interpolateRainbow, modules.length + 1));
      const color = (d: Node): string => {
        const top = d.ancestors().at(-2) ?? d;
        return d3.color(hue(top.data.name))?.darker(d.depth * 0.35).formatHex() ?? '#888';
      };

      const svg = d3
        .create('svg')
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', [-width / 2, -height / 2, width, height])
        .attr('font-size', preview ? 9 : 11);
      const paths = svg
        .append('g')
        .selectAll('path')
        .data(nodes)
        .join('path')
        .attr('fill', color)
        .attr('d', arc)
        .style('cursor', (d) => (d.children ? 'pointer' : null))
        .on('click', (_, d) => zoom(d.children ? d : ((d.parent ?? root) as Node)));
      paths.append('title').text((d) => {
        const path = d.ancestors().reverse().slice(1).map((a) => a.data.name).join(' › ');
        return d.data.description ? `${path}\n${d.data.description}` : `${path}\n${d.value} symbols`;
      });

      // Labels where the arc is long enough to hold one, turned to read outward.
      const labels = svg.append('g').attr('pointer-events', 'none').attr('text-anchor', 'middle').attr('fill', '#fff');
      const label = labels.selectAll('text').data(nodes).join('text').attr('dy', '0.32em');
      // Labels run along the radius: the ring's depth bounds their length, the arc their height.
      const charWidth = preview ? 5.4 : 6.6;
      const fit = (d: Node): string => {
        const r = (radius(d.y0) + radius(d.y1)) / 2;
        if (r * (angle(d.x1) - angle(d.x0)) < (preview ? 10 : 12)) return '';
        const room = Math.floor((radius(d.y1) - radius(d.y0) - 6) / charWidth);
        const name = d.data.name.replace(/^d3-/, '');
        return room < 3 ? '' : name.length <= room ? name : `${name.slice(0, room - 1)}…`;
      };
      const place = (d: Node): string => {
        const a = ((angle(d.x0) + angle(d.x1)) / 2) * (180 / Math.PI);
        const r = (radius(d.y0) + radius(d.y1)) / 2;
        return `rotate(${a - 90}) translate(${r},0) rotate(${a < 180 ? 0 : 180})`;
      };

      // The centre names the focus; clicking it zooms back out.
      let focus: Node = root as Node;
      svg
        .append('circle')
        .attr('r', R * 0.17)
        .attr('fill', 'transparent')
        .style('cursor', 'pointer')
        .on('click', () => zoom(focus.parent ?? (root as Node)));
      const title = svg.append('text').attr('text-anchor', 'middle').attr('fill', 'currentColor').attr('pointer-events', 'none');

      function render(): void {
        paths.attr('d', arc).attr('fill-opacity', (d) => (radius(d.y1) - radius(d.y0) > 1 && angle(d.x1) > angle(d.x0) ? 1 : 0));
        label.attr('transform', place).text(fit);
      }
      function zoom(p: Node): void {
        focus = p;
        title.text(p === root ? 'd3' : p.data.name).attr('font-weight', 600);
        // One tween moves both domains; every arc and label is redrawn from the scales each frame.
        svg
          .transition()
          .duration(900)
          .tween('zoom', () => {
            const x = d3.interpolate(angle.domain(), [p.x0, p.x1]);
            const y = d3.interpolate(radius.domain(), [p.y1, 1]);
            return (t) => {
              angle.domain(x(t));
              radius.domain(y(t));
              render();
            };
          });
      }

      title.text('d3').attr('dy', '0.32em').attr('font-weight', 600);
      render();
      stage.root.append(svg.node()!);

      // Cards zoom into one module after another, and back out in between.
      if (preview) {
        const tops = (root.children ?? []) as Node[];
        stage.every(2600, (i) => zoom(i % 2 ? (tops[((i - 1) / 2) % tops.length] ?? (root as Node)) : (root as Node)));
      }
    },
    { height: 560 },
  );

export default mount;
