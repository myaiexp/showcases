// delaunay.update() after moving delaunay.points in place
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
      const rnd = d3.randomLcg(2);
      const n = stage.preview ? 60 : 160;
      const delaunay = new d3.Delaunay(Float64Array.from(d3.range(2 * n), (i) => (i % 2 ? rnd() * height : rnd() * width)));
      const voronoi = delaunay.voronoi([0, 0, width, height]);
      const vel = new Float64Array(2 * n);
      const home = Float64Array.from(delaunay.points);
      let target: [number, number] = [width / 2, height / 2];
      let pointer = false;
      canvas.addEventListener('pointermove', (e) => {
        pointer = true;
        target = d3.pointer(e);
      });
      canvas.addEventListener('pointerleave', () => (pointer = false));

      stage.own(
        d3.timer((ms) => {
          if (!pointer) target = [width / 2 + Math.cos(ms / 1500) * width * 0.3, height / 2 + Math.sin(ms / 1100) * height * 0.3];
          const p = delaunay.points as Float64Array;
          const R = Math.min(width, height) * 0.28;
          for (let i = 0; i < n; i++) {
            // Each site is held on a spring to its home; the attractor pushes sites out of its way.
            const hx = home[2 * i]!, hy = home[2 * i + 1]!;
            const dx = p[2 * i]! - target[0], dy = p[2 * i + 1]! - target[1];
            const d = Math.hypot(dx, dy) + 0.01;
            const push = d < R ? ((R - d) / R) ** 2 * 3 : 0;
            vel[2 * i] = vel[2 * i]! * 0.82 + (hx - p[2 * i]!) * 0.05 + (dx / d) * push;
            vel[2 * i + 1] = vel[2 * i + 1]! * 0.82 + (hy - p[2 * i + 1]!) * 0.05 + (dy / d) * push;
            p[2 * i] = Math.min(width, Math.max(0, p[2 * i]! + vel[2 * i]!));
            p[2 * i + 1] = Math.min(height, Math.max(0, p[2 * i + 1]! + vel[2 * i + 1]!));
          }
          delaunay.update();
          voronoi.update();
          context.clearRect(0, 0, width, height);
          for (const cell of voronoi.cellPolygons()) {
            const sx = p[2 * cell.index]!, sy = p[2 * cell.index + 1]!;
            const dist = Math.hypot(sx - home[2 * cell.index]!, sy - home[2 * cell.index + 1]!) * 3;
            context.beginPath(), voronoi.renderCell(cell.index, context);
            context.fillStyle = d3.interpolateCool(Math.min(1, dist / 80));
            context.globalAlpha = 0.85;
            context.fill();
          }
          context.globalAlpha = 1;
          context.beginPath();
          voronoi.render(context);
          context.strokeStyle = '#0b0f14';
          context.lineWidth = 1;
          context.stroke();
          context.beginPath(), context.arc(target[0], target[1], 5, 0, 2 * Math.PI), (context.fillStyle = '#fff'), context.fill();
        }),
      );
    },
    { height: 440 },
  );

export default mount;
