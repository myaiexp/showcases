// stratify().path() on slash paths: missing folders are created
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { apiTree } from '../../shared/api.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      // Rows are only the symbols: "d3-array/Summarize/d3.max". The folders in between are never listed.
      const rows: { path: string; description: string }[] = [];
      for (const mod of apiTree().children!)
        for (const t of mod.children ?? []) {
          if (t.kind === 'topic') for (const s of t.children ?? []) rows.push({ path: `d3/${mod.name}/${t.name}/${s.name.replace(/\//g, '÷')}`, description: s.description ?? '' });
          else rows.push({ path: `d3/${mod.name}/${t.name.replace(/\//g, '÷')}`, description: t.description ?? '' });
        }
      const pairs = [['d3-array', 'd3-axis'], ['d3-chord', 'd3-contour'], ['d3-delaunay', 'd3-force'], ['d3-hierarchy', 'd3-path']];
      let index = 0;
      const fs = stage.preview ? 9 : 12;
      const list = svg.append('g').attr('font-family', 'ui-monospace, monospace').attr('font-size', fs);
      const head = svg.append('text').attr('x', 8).attr('y', 15).attr('fill', '#e9c46a').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');

      function show(): void {
        const [m1, m2] = pairs[index % pairs.length]!;
        const seen = new Set<string>();
        const part = [...rows.filter((r) => r.path.startsWith(`d3/${m1}/`)).slice(0, 7), ...rows.filter((r) => r.path.startsWith(`d3/${m2}/`)).slice(0, 6)].filter((r) => !seen.has(r.path) && seen.add(r.path));
        const root = d3.stratify<{ path: string; description: string }>().path((d) => d.path)(part);
        root.sort((a, b) => d3.ascending(a.id, b.id));
        const nodes = root.descendants();
        const lh = Math.min(fs + 5, (height - 28) / nodes.length);
        head.text(`stratify().path(d => d.path)  ·  ${part.length} rows → ${nodes.length} nodes`);
        list.selectAll<SVGTextElement, d3.HierarchyNode<{ path: string; description: string }>>('text').data(nodes, (d) => d.id!).join((e) => e.append('text').attr('opacity', 0))
          .attr('x', (d) => 8 + d.depth * 14)
          .attr('y', (_, i) => 32 + i * lh)
          .attr('fill', (d) => (d.data ? '#e8eef7' : '#e9c46a'))
          .text((d) => `${d.depth ? '└ ' : ''}${(d.id ?? '').split('/').pop()}${d.data ? '' : '/  (created)'}`)
          .transition().duration(400).attr('opacity', 1);
      }
      show();
      stage.every(stage.preview ? 2600 : 3000, () => ((index = (index + 1) % pairs.length), list.selectAll('text').remove(), show()));
    },
    { height: 380 },
  );

export default mount;
