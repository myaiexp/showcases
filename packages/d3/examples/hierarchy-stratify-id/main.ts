// A flat id/parentId table on the left stratified into a tree on the right
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { apiOutline } from '../../shared/api.ts';
import { createStage } from '../../shared/stage.ts';

interface Row { id: string; parentId: string | null; label: string }

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      // Flatten six modules of the index to rows, in document order so every parent precedes its children.
      const rows: Row[] = [{ id: 'd3', parentId: null, label: 'd3' }];
      for (const mod of apiOutline().children!.slice(0, 6)) {
        rows.push({ id: mod.name, parentId: 'd3', label: mod.name });
        for (const topic of mod.children ?? []) rows.push({ id: `${mod.name}/${topic.name}`, parentId: mod.name, label: topic.name });
      }
      const split = stage.preview ? 0.4 : 0.34;
      const lh = Math.min(14, (height - 30) / rows.length);
      svg.append('text').attr('x', 8).attr('y', 14).attr('fill', '#9db4d0').attr('font-size', 10).attr('font-family', 'ui-monospace, monospace').text('id → parentId');
      const table = svg.append('g').attr('font-size', Math.min(9, lh)).attr('font-family', 'ui-monospace, monospace').attr('fill', 'currentColor');
      table.selectAll('text').data(rows).join('text').attr('x', 8).attr('y', (_, i) => 28 + i * lh).text((d) => `${d.label.slice(0, 18)} → ${d.parentId ?? '∅'}`).attr('opacity', 0.25);
      const cursor = svg.append('rect').attr('x', 4).attr('width', width * split - 8).attr('height', lh).attr('fill', '#e9c46a').attr('fill-opacity', 0.25);
      const tree = svg.append('g');
      const caption = svg.append('text').attr('x', width * split + 6).attr('y', 14).attr('fill', '#e8eef7').attr('font-size', 11).attr('font-family', 'ui-monospace, monospace');
      const color = d3.scaleOrdinal(d3.schemeTableau10);

      function show(n: number): void {
        const part = rows.slice(0, Math.max(1, n));
        const root = d3.stratify<Row>().id((d) => d.id).parentId((d) => d.parentId)(part);
        const w = width - width * split - 20, h = height - 40;
        d3.tree<Row>().size([h, w - 70])(root);
        tree.attr('transform', `translate(${width * split + 10},26)`);
        tree.selectAll('path').data(root.links()).join('path').attr('fill', 'none').attr('stroke', '#566a85').attr('d', (l) => `M${l.source.y},${l.source.x}C${(l.source.y! + l.target.y!) / 2},${l.source.x} ${(l.source.y! + l.target.y!) / 2},${l.target.x} ${l.target.y},${l.target.x}`);
        tree.selectAll<SVGGElement, d3.HierarchyNode<Row>>('g').data(root.descendants(), (d) => d.id!).join((e) => {
          const g = e.append('g');
          g.append('circle').attr('r', 3.5);
          g.append('text').attr('x', 6).attr('dy', '0.32em').attr('font-size', stage.preview ? 0 : 9).attr('fill', 'currentColor');
          return g;
        }).attr('transform', (d) => `translate(${d.y},${d.x})`).each(function (d) {
          d3.select(this).select('circle').attr('fill', color(d.depth === 0 ? 'root' : String(d.ancestors().at(-2)!.id)));
          d3.select(this).select('text').text(d.data.label);
        });
        cursor.attr('y', 28 + (part.length - 1) * lh - lh * 0.8);
        table.selectAll('text').attr('opacity', (_, i) => (i < part.length ? 1 : 0.25));
        caption.text(stage.preview ? `${part.length} rows` : `stratify()(rows.slice(0, ${part.length}))`);
      }
      show(rows.length);
      if (stage.bar) slider(stage.bar, 'rows read', [1, rows.length, 1], rows.length, show);
      else stage.every(280, (i) => show((i % (rows.length + 6)) + 1 > rows.length ? rows.length : (i % (rows.length + 6)) + 1));
    },
    { height: 480 },
  );

export default mount;
