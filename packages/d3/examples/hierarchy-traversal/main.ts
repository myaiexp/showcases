// Visit order of each, eachBefore and eachAfter on one tree
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button, select } from '../../shared/controls.ts';
import { apiTree, type ApiNode } from '../../shared/api.ts';
import { createStage } from '../../shared/stage.ts';

const modes = ['each', 'eachBefore', 'eachAfter'] as const;
type Mode = (typeof modes)[number];
type N = d3.HierarchyNode<ApiNode>;

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      // One module of the index (d3-array) with its topics, as a small tidy tree.
      const sub = apiTree().children!.find((c) => c.name === 'd3-array')!;
      const root = d3.hierarchy<ApiNode>({ ...sub, children: sub.children?.map((t) => ({ ...t, children: t.children?.slice(0, 3) })).slice(0, 3) });
      const m = 24;
      d3.tree<ApiNode>().size([height - 2 * m - 20, width - 2 * m - (stage.preview ? 40 : 150)])(root);
      const nodes = root.descendants();
      const px = (d: N): number => m + (d.y ?? 0), py = (d: N): number => m + 14 + (d.x ?? 0);
      svg.append('g').attr('fill', 'none').attr('stroke', '#3a4a60').selectAll('path').data(root.links()).join('path').attr('d', (l) => `M${px(l.source as N)},${py(l.source as N)}C${(px(l.source as N) + px(l.target as N)) / 2},${py(l.source as N)} ${(px(l.source as N) + px(l.target as N)) / 2},${py(l.target as N)} ${px(l.target as N)},${py(l.target as N)}`);
      const g = svg.append('g').selectAll('g').data(nodes).join('g').attr('transform', (d) => `translate(${px(d)},${py(d)})`);
      const dot = g.append('circle').attr('r', stage.preview ? 8 : 12).attr('fill', '#16202e').attr('stroke', '#566a85').attr('stroke-width', 2);
      const num = g.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('font-size', stage.preview ? 8 : 11).attr('fill', '#0b0f14').attr('font-weight', 700);
      g.append('text').attr('x', stage.preview ? 11 : 16).attr('dy', '0.35em').attr('fill', 'currentColor').attr('font-size', stage.preview ? 0 : 11).text((d) => d.data.name.replace(/^d3-/, ''));
      svg.append('text').attr('x', 8).attr('y', 16).attr('fill', '#e8eef7').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const title = svg.select('text:last-child');
      const color = d3.scaleSequential(d3.interpolateYlGnBu).domain([-3, nodes.length]);

      let mode: Mode = 'each';
      let timer: ReturnType<typeof setTimeout>[] = [];
      function play(): void {
        timer.forEach(clearTimeout);
        timer = [];
        const order: N[] = [];
        root[mode]((d) => void order.push(d));
        title.text(`root.${mode}(node => visit(node))`);
        dot.attr('fill', '#16202e').attr('stroke', '#566a85');
        num.text('');
        order.forEach((d, i) => {
          timer.push(setTimeout(() => {
            if (!stage.alive) return;
            dot.filter((n) => n === d).attr('fill', color(i)).attr('stroke', '#fff');
            num.filter((n) => n === d).text(i + 1);
          }, i * (stage.preview ? 220 : 350)));
        });
      }
      stage.onCleanup(() => timer.forEach(clearTimeout));
      play();
      if (stage.bar) {
        select(stage.bar, 'traversal', modes, mode, (v) => ((mode = v), play()));
        button(stage.bar, 'Replay', play);
      } else {
        stage.every(nodes.length * 220 + 1200, (i) => ((mode = modes[i % 3]!), play()));
      }
    },
    { height: 380 },
  );

export default mount;
