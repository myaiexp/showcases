// The same hierarchy laid out by d3.tree and d3.cluster
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { apiOutline } from '../../shared/api.ts';
import { moduleColor } from '../../shared/a-hier-data.ts';
import { createStage } from '../../shared/stage.ts';

type O = ReturnType<typeof apiOutline>;
type N = d3.HierarchyNode<O>;
const layouts = ['tree', 'cluster'] as const;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [-width / 2, -height / 2, width, height]);
      stage.root.append(svg.node()!);
      const r = Math.min(width, height) / 2 - (stage.preview ? 8 : 20);
      const sep = (a: N, b: N): number => (a.parent === b.parent ? 1 : 2) / (a.depth || 1);
      const treeRoot = d3.tree<O>().size([2 * Math.PI, r]).separation(sep)(d3.hierarchy(apiOutline()));
      const clusterRoot = d3.cluster<O>().size([2 * Math.PI, r]).separation(sep)(d3.hierarchy(apiOutline()));
      const nodes = treeRoot.descendants();
      const cnodes = clusterRoot.descendants();
      const pos = (angle: number, rad: number): string => `translate(${rad * Math.cos(angle - Math.PI / 2)},${rad * Math.sin(angle - Math.PI / 2)})`;

      const linkGen = d3.linkRadial<{ source: [number, number]; target: [number, number] }, [number, number]>().angle((d) => d[0]).radius((d) => d[1]);
      const links = svg.append('g').attr('fill', 'none').attr('stroke', '#3a4a60').selectAll('path').data(treeRoot.links().map((l, i) => ({ l, i }))).join('path');
      const dots = svg.append('g').selectAll('circle').data(nodes.map((d, i) => ({ d, i }))).join('circle').attr('r', (o) => (o.d.children ? 3.2 : 2.4)).attr('fill', (o) => moduleColor(o.d));
      const label = svg.append('text').attr('x', -width / 2 + 8).attr('y', -height / 2 + 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');

      function show(kind: (typeof layouts)[number], animate = true): void {
        const src = kind === 'tree' ? nodes : cnodes;
        const lk = (kind === 'tree' ? treeRoot : clusterRoot).links();
        label.text(`d3.${kind}().size([2π, r])`);
        const t = animate ? 1100 : 0;
        dots.transition().duration(t).attrTween('transform', (o) => d3.interpolateString(dots.filter((p) => p === o).attr('transform') ?? pos(0, 0), pos(src[o.i]!.x!, src[o.i]!.y!)));
        links.transition().duration(t).attr('d', (o) => linkGen({ source: [lk[o.i]!.source.x!, lk[o.i]!.source.y!], target: [lk[o.i]!.target.x!, lk[o.i]!.target.y!] } as never));
      }
      show('tree', false);
      if (stage.bar) select(stage.bar, 'layout', layouts, 'tree', (v) => show(v));
      else stage.every(2400, (i) => show(layouts[(i + 1) % 2]!));
    },
    { height: 560 },
  );

export default mount;
