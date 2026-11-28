// A growing quadtree: points added along a spiral, the extent covered as needed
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
      const tree = d3.quadtree<[number, number]>();
      const queue: [number, number][] = [];
      let k = 0;
      // The view always fits the root's extent, so each cover() visibly zooms the picture out.
      let zoom = 1;

      function draw(): void {
        const ext = tree.extent();
        context.clearRect(0, 0, width, height);
        if (!ext) return void context.fillText('empty quadtree', 8, 15);
        const [[x0, y0], [x1, y1]] = ext;
        const span = Math.max(x1 - x0, y1 - y0);
        const target = (Math.min(width, height) - 30) / span;
        zoom += (target - zoom) * 0.2;
        const ox = width / 2 - ((x0 + x1) / 2) * zoom, oy = height / 2 + 6 - ((y0 + y1) / 2) * zoom;
        context.strokeStyle = 'rgba(120,160,210,0.4)';
        context.beginPath();
        tree.visit((_, a, b, c, d) => void context.rect(ox + a * zoom, oy + b * zoom, (c - a) * zoom, (d - b) * zoom));
        context.stroke();
        context.strokeStyle = '#e9c46a';
        context.lineWidth = 2;
        context.strokeRect(ox + x0 * zoom, oy + y0 * zoom, (x1 - x0) * zoom, (y1 - y0) * zoom);
        context.lineWidth = 1;
        context.fillStyle = '#e8eef7';
        for (const p of tree.data()) context.fillRect(ox + p[0] * zoom - 2, oy + p[1] * zoom - 2, 4, 4);
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`size ${tree.size()} · extent ${Math.round(x1 - x0)} × ${Math.round(y1 - y0)}`, 8, 15);
      }
      const add = (p: [number, number]): void => {
        tree.add(p);
        queue.push(p);
        if (queue.length > 90) tree.remove(queue.shift()!);
      };
      const spiral = (): [number, number] => {
        const a = k * 0.45, r = 3 + k * 1.1;
        k++;
        return [Math.cos(a) * r, Math.sin(a) * r];
      };
      for (let i = 0; i < 4; i++) add(spiral());
      stage.own(d3.timer(draw));
      stage.own(d3.interval(() => add(spiral()), stage.preview ? 140 : 110));
      canvas.addEventListener('click', (e) => {
        const ext = tree.extent()!;
        const span = Math.max(ext[1][0] - ext[0][0], ext[1][1] - ext[0][1]);
        const [px, py] = d3.pointer(e);
        const z = (Math.min(width, height) - 30) / span;
        add([(px - (width / 2 - ((ext[0][0] + ext[1][0]) / 2) * z)) / z, (py - (height / 2 + 6 - ((ext[0][1] + ext[1][1]) / 2) * z)) / z]);
      });
    },
    { height: 460 },
  );

export default mount;
