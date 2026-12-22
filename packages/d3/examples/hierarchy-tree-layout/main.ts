// d3.tree on the module/topic outline; size or nodeSize
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { apiOutline } from '../../shared/api.ts';
import { moduleColor } from '../../shared/a-hier-data.ts';
import { createStage } from '../../shared/stage.ts';

const sizing = ['size([h, w])', 'nodeSize([10, 140])'] as const;
const seps = ['default', 'siblings tight', 'cousins far'] as const;
type O = ReturnType<typeof apiOutline>;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const root = d3.hierarchy(apiOutline());
      const g = svg.append('g');
      const label = svg.append('text').attr('x', 8).attr('y', 15).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      let mode: (typeof sizing)[number] = sizing[0], sep: (typeof seps)[number] = 'default';

      function draw(): void {
        const layout = d3.tree<O>();
        const rowH = stage.preview ? 2.1 : 10;
        if (mode === sizing[0]) layout.size([height - 30, width - (stage.preview ? 20 : 150)]);
        else layout.nodeSize([rowH, stage.preview ? 60 : 140]);
        layout.separation(sep === 'default' ? (a, b) => (a.parent === b.parent ? 1 : 2) : sep === 'siblings tight' ? (a, b) => (a.parent === b.parent ? 0.6 : 2) : (a, b) => (a.parent === b.parent ? 1 : 4));
        const r = layout(root.copy());
        // nodeSize leaves x centred on 0 and unbounded: centre it in the box.
        const xs = r.descendants().map((d) => d.x!);
        const dx = mode === sizing[0] ? 0 : height / 2 - (d3.min(xs)! + d3.max(xs)!) / 2;
        const dy = mode === sizing[0] ? 0 : 10;
        const link = d3.linkHorizontal<d3.HierarchyLink<O>, d3.HierarchyNode<O>>().x((d) => d.y!).y((d) => d.x!);
        g.attr('transform', `translate(${10 + dy},${mode === sizing[0] ? 24 : dx})`);
        g.selectAll('path').data(r.links()).join('path').attr('fill', 'none').attr('stroke', '#3a4a60').attr('d', (l) => link(l));
        g.selectAll<SVGGElement, d3.HierarchyNode<O>>('g').data(r.descendants()).join((e) => {
          const n = e.append('g');
          n.append('circle').attr('r', 2.8);
          n.append('text').attr('x', 6).attr('dy', '0.32em').attr('font-size', 8).attr('fill', 'currentColor');
          return n;
        }).attr('transform', (d) => `translate(${d.y},${d.x})`).each(function (d) {
          d3.select(this).select('circle').attr('fill', moduleColor(d));
          d3.select(this).select('text').text(stage.preview || d.children ? '' : d.data.name.slice(0, 22));
        });
        label.text(`tree().${mode}.separation(${sep})`);
      }
      draw();
      if (stage.bar) {
        select(stage.bar, 'sizing', sizing, mode, (v) => ((mode = v), draw()));
        select(stage.bar, 'separation', seps, sep, (v) => ((sep = v), draw()));
      } else {
        stage.every(1800, (i) => {
          mode = sizing[(i >> 1) % 2]!;
          sep = seps[i % 3]!;
          draw();
        });
      }
    },
    { height: 560 },
  );

export default mount;
