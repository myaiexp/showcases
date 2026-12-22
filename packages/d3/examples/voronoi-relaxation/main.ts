// Voronoi cells relaxing toward their centroids around one moving seed
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height, preview } = stage;
      const { canvas, context } = stage.canvas();
      const n = preview ? 140 : 640;
      const reach = preview ? 34 : 90; // the cursor seed pushes points within this radius

      // Seeded random points; point 0 is the "cursor" seed that never relaxes.
      const random = d3.randomLcg(7);
      const points = Array.from({ length: n }, () => [random() * width, random() * height] as [number, number]);
      const delaunay = d3.Delaunay.from(points);
      const voronoi = delaunay.voronoi([0, 0, width, height]);

      let cursor: [number, number] = [width / 2, height / 2];
      let held = false;
      d3.select(canvas)
        .on('pointermove', (event) => {
          cursor = d3.pointer(event);
          held = true;
        })
        .on('pointerleave', () => (held = false));

      stage.own(
        d3.timer((elapsed) => {
          // Without a pointer, the cursor seed traces a slow figure eight.
          if (!held) {
            const t = elapsed / 2600;
            cursor = [width / 2 + Math.sin(t) * width * 0.36, height / 2 + Math.sin(2 * t) * height * 0.3];
          }

          // One step of Lloyd's relaxation: move each point part-way to its cell's centroid,
          // write it back into delaunay.points, then rebuild the triangulation and the cells.
          const p = delaunay.points as Float64Array; // typed read-only, but update() reads it back
          p[0] = cursor[0];
          p[1] = cursor[1];
          for (let i = 1; i < n; ++i) {
            const cell = voronoi.cellPolygon(i);
            if (!cell) continue;
            const [cx, cy] = d3.polygonCentroid(cell);
            let x = (p[2 * i] ?? 0) + (cx - (p[2 * i] ?? 0)) * 0.12;
            let y = (p[2 * i + 1] ?? 0) + (cy - (p[2 * i + 1] ?? 0)) * 0.12;
            // Points near the cursor seed are pushed out of its way, so its cell opens up.
            const dx = x - cursor[0];
            const dy = y - cursor[1];
            const d = Math.hypot(dx, dy) || 1;
            if (d < reach) {
              x += (dx / d) * (reach - d) * 0.3;
              y += (dy / d) * (reach - d) * 0.3;
            }
            p[2 * i] = Math.max(0, Math.min(width, x));
            p[2 * i + 1] = Math.max(0, Math.min(height, y));
          }
          delaunay.update();
          voronoi.update();

          // Each cell is coloured by where its seed is now, so colour flows as the cells move.
          context.clearRect(0, 0, width, height);
          for (let i = 0; i < n; ++i) {
            context.beginPath();
            voronoi.renderCell(i, context);
            const hue = ((p[2 * i] ?? 0) / width) * 0.7 + ((p[2 * i + 1] ?? 0) / height) * 0.3;
            context.fillStyle = i === 0 ? '#ffffff' : d3.interpolateSinebow(hue);
            context.globalAlpha = i === 0 ? 0.9 : 0.55;
            context.fill();
          }
          context.globalAlpha = 1;
          context.beginPath();
          voronoi.render(context);
          context.strokeStyle = 'rgba(10,10,16,0.85)';
          context.lineWidth = 1.2;
          context.stroke();
          context.beginPath();
          delaunay.renderPoints(context, preview ? 1.2 : 1.6);
          context.fillStyle = 'rgba(10,10,16,0.8)';
          context.fill();
        }),
      );
    },
    { height: 480 },
  );

export default mount;
