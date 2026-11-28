// A radial tree of the API index with ancestors on hover and node.path between
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { apiOutline } from '../../shared/api.ts';
import { moduleColor } from '../../shared/a-hier-data.ts';
import { createStage } from '../../shared/stage.ts';

type N = d3.HierarchyNode<ReturnType<typeof apiOutline>>;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const radius = Math.min(width, height) / 2 - (stage.preview ? 6 : 14);
      const root = d3.hierarchy(apiOutline());
      d3.tree<ReturnType<typeof apiOutline>>().size([2 * Math.PI, radius]).separation((a, b) => (a.parent === b.parent ? 1 : 2) / (a.depth || 1))(root);
      const pt = (d: N): [number, number] => [(d.y ?? 0) * Math.cos((d.x ?? 0) - Math.PI / 2), (d.y ?? 0) * Math.sin((d.x ?? 0) - Math.PI / 2)];
      const link = d3.linkRadial<d3.HierarchyLink<ReturnType<typeof apiOutline>>, N>().angle((d) => d.x ?? 0).radius((d) => d.y ?? 0);

      svg.append('g').attr('fill', 'none').attr('stroke', '#2c3d55').selectAll('path').data(root.links()).join('path').attr('d', (l) => link(l as never) as string);
      const hot = svg.append('path').attr('fill', 'none').attr('stroke', '#e9c46a').attr('stroke-width', 2.5).attr('stroke-linecap', 'round');
      const nodes = root.descendants();
      const dots = svg.append('g').selectAll('circle').data(nodes).join('circle').attr('transform', (d) => `translate(${pt(d)})`).attr('r', (d) => (d.depth === 0 ? 5 : d.children ? 3.5 : 2.5)).attr('fill', (d) => moduleColor(d));
      const label = svg.append('text').attr('x', -width / 2 + 8).attr('y', -height / 2 + 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let pinned: N | undefined;

      const line = d3.line<N>().x((d) => pt(d)[0]).y((d) => pt(d)[1]).curve(d3.curveBundle.beta(0.8));
      function show(a: N | undefined, b?: N): void {
        if (!a) {
          hot.attr('d', null);
          label.text('hover a node');
          return;
        }
        if (b && b !== a) {
          const route = a.path(b);
          hot.attr('d', line(route));
          label.text(`path: ${route.map((d) => d.data.name.replace(/^d3-/, '')).join(' → ')}`.slice(0, stage.preview ? 40 : 100));
        } else {
          const up = a.ancestors();
          hot.attr('d', line(up));
          label.text(`ancestors: ${up.map((d) => d.data.name).join(' ← ')}`.slice(0, stage.preview ? 40 : 100));
        }
        dots.attr('opacity', (d) => (!b && a.ancestors().includes(d)) || (b && a.path(b).includes(d)) ? 1 : 0.35);
      }
      dots.on('pointerenter', (_, d) => show(d, pinned)).on('pointerleave', () => (pinned ? show(pinned) : (dots.attr('opacity', 1), show(undefined)))).on('click', (_, d) => ((pinned = pinned === d ? undefined : d), show(d, pinned)));
      show(undefined);
      if (stage.preview) {
        const leaves = root.leaves();
        const find = (name: string): N => root.find((d) => d.data.name === name) ?? leaves[0]!;
        const pairs: [string, string][] = [['d3-array', 'd3-zoom'], ['d3-scale', 'd3-geo'], ['d3-force', 'd3-axis'], ['d3-hierarchy', 'd3-time']];
        stage.every(1500, (i) => {
          const [a, b] = pairs[i % pairs.length]!;
          dots.attr('opacity', 1);
          show(find(a), find(b));
        });
      }
    },
    { height: 560 },
  );

export default mount;
