// A rectangular brush answered by quadtree.visit, pruning cells outside it
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { canvas, context } = stage.canvas();
      const rnd = d3.randomLcg(31);
      const pts: [number, number][] = d3.range(stage.preview ? 1500 : 5000).map(() => [rnd() * width, rnd() * height]);
      const tree = d3.quadtree(pts);
      let box = { x0: width * 0.3, y0: height * 0.3, x1: width * 0.55, y1: height * 0.65 };
      let start: [number, number] | null = null;

      function draw(): void {
        const selected = new Set<[number, number]>();
        let visited = 0;
        tree.visit((node, x0, y0, x1, y1) => {
          visited++;
          if (!node.length) {
            let leaf: typeof node | undefined = node;
            do {
              const d = (leaf as unknown as { data: [number, number] }).data;
              if (d[0] >= box.x0 && d[0] < box.x1 && d[1] >= box.y0 && d[1] < box.y1) selected.add(d);
            } while ((leaf = (leaf as unknown as { next?: typeof node }).next));
          }
          // Prune: true means "do not descend into this cell's children".
          return x0 >= box.x1 || y0 >= box.y1 || x1 < box.x0 || y1 < box.y0;
        });
        context.clearRect(0, 0, width, height);
        context.fillStyle = '#4c6a90';
        for (const p of pts) if (!selected.has(p)) context.fillRect(p[0] - 0.7, p[1] - 0.7, 1.4, 1.4);
        context.fillStyle = '#e9c46a';
        for (const p of selected) context.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3);
        context.strokeStyle = '#e9c46a';
        context.lineWidth = 1.5;
        context.strokeRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0);
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`${selected.size} selected · visited ${visited} cells · ${pts.length} points`, 8, 15);
      }
      draw();
      canvas.addEventListener('pointerdown', (e) => {
        start = d3.pointer(e);
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!start) return;
        const [x, y] = d3.pointer(e);
        box = { x0: Math.min(start[0], x), y0: Math.min(start[1], y), x1: Math.max(start[0], x), y1: Math.max(start[1], y) };
        draw();
      });
      canvas.addEventListener('pointerup', () => (start = null));
      if (stage.preview) {
        stage.own(
          d3.timer((ms) => {
            const w = width * (0.15 + 0.1 * Math.sin(ms / 1700)), h = height * (0.25 + 0.1 * Math.cos(ms / 1300));
            const cx = width * (0.5 + 0.3 * Math.sin(ms / 2000)), cy = height * (0.55 + 0.2 * Math.cos(ms / 1500));
            box = { x0: cx - w, y0: cy - h, x1: cx + w, y1: cy + h };
            draw();
          }),
        );
      }
    },
    { height: 460 },
  );

export default mount;
