// Aggregates computed bottom-up with visitAfter
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

interface Agg { count: number; cx: number; cy: number }

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      const rnd = d3.randomNormal.source(d3.randomLcg(5));
      const pts: [number, number][] = d3.range(stage.preview ? 700 : 2500).map((i) => {
        const c = [[0.3, 0.35, 0.08], [0.68, 0.5, 0.12], [0.45, 0.8, 0.05]][i % 3]!;
        return [rnd(c[0]! * width, c[2]! * width)(), rnd(c[1]! * height, c[2]! * width)()];
      });
      const tree = d3.quadtree<[number, number]>().extent([[0, 0], [width, height]]).addAll(pts);
      // visitAfter runs children first: each internal cell sums its four children's aggregates.
      const agg = new Map<unknown, Agg>();
      tree.visitAfter((node) => {
        const a: Agg = { count: 0, cx: 0, cy: 0 };
        if (!node.length) {
          let leaf: unknown = node;
          while (leaf) {
            const l = leaf as { data: [number, number]; next?: unknown };
            a.count++;
            a.cx += l.data[0];
            a.cy += l.data[1];
            leaf = l.next;
          }
        } else {
          for (const child of node as unknown as (typeof node | undefined)[]) {
            const c = child && agg.get(child);
            if (c) {
              a.count += c.count;
              a.cx += c.cx;
              a.cy += c.cy;
            }
          }
        }
        agg.set(node, a);
      });
      const color = d3.scaleSequentialSqrt(d3.interpolateInferno);
      let depth = 4;

      function draw(): void {
        context.clearRect(0, 0, width, height);
        const cells: { x0: number; y0: number; x1: number; y1: number; a: Agg }[] = [];
        // Depth by cell size: the root is the full extent, each level halves it.
        tree.visit((node, x0, y0, x1, y1) => {
          const level = Math.round(Math.log2(width / (x1 - x0)));
          const a = agg.get(node)!;
          if (level === depth || (level < depth && !node.length)) cells.push({ x0, y0, x1, y1, a });
          return level >= depth;
        });
        color.domain([0, d3.max(cells, (c) => c.a.count / ((c.x1 - c.x0) * (c.y1 - c.y0)))!]);
        for (const c of cells) {
          context.fillStyle = color(c.a.count / ((c.x1 - c.x0) * (c.y1 - c.y0)));
          context.fillRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0);
          context.strokeStyle = 'rgba(0,0,0,0.35)';
          context.strokeRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0);
          if (c.a.count > 0 && depth <= 5) {
            context.beginPath(), context.arc(c.a.cx / c.a.count, c.a.cy / c.a.count, 2.2, 0, 2 * Math.PI);
            context.fillStyle = '#fff';
            context.fill();
          }
        }
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`visitAfter · depth ${depth} · ${cells.length} cells · root count ${agg.get(tree.root())!.count}`, 8, 15);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'depth', [1, 7, 1], depth, (v) => ((depth = v), draw()));
      else stage.every(900, (i) => ((depth = 1 + (i % 7)), draw()));
    },
    { height: 460 },
  );

export default mount;
