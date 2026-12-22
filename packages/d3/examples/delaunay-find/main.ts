// A pointer finds its nearest of hundreds of sites with delaunay.find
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
      const rnd = d3.randomLcg(77);
      const n = stage.preview ? 250 : 800;
      const pts = d3.range(n).map((): [number, number] => [rnd() * width, rnd() * height]);
      const delaunay = d3.Delaunay.from(pts);
      const voronoi = delaunay.voronoi([0, 0, width, height]);
      let hit = -1;
      let px = width / 2, py = height / 2;

      function draw(): void {
        context.clearRect(0, 0, width, height);
        context.beginPath();
        voronoi.render(context);
        context.strokeStyle = '#1f2d44';
        context.lineWidth = 1;
        context.stroke();
        context.beginPath(), delaunay.renderPoints(context, 1.6), (context.fillStyle = '#6b86ad'), context.fill();
        if (hit < 0) return;
        context.beginPath();
        voronoi.renderCell(hit, context);
        context.fillStyle = 'rgba(233,196,106,0.35)';
        context.fill();
        context.strokeStyle = '#e9c46a';
        context.lineWidth = 1.5;
        context.stroke();
        context.beginPath();
        context.moveTo(px, py);
        context.lineTo(...pts[hit]!);
        context.strokeStyle = '#fff';
        context.lineWidth = 1;
        context.stroke();
        context.beginPath(), context.arc(...pts[hit]!, 4, 0, 2 * Math.PI), (context.fillStyle = '#e9c46a'), context.fill();
        context.beginPath(), context.arc(px, py, 3, 0, 2 * Math.PI), (context.fillStyle = '#fff'), context.fill();
        context.fillStyle = '#c9d3e0';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`find(${Math.round(px)}, ${Math.round(py)}) → ${hit}   contains: ${voronoi.contains(hit, px, py)}`, 8, 16);
      }
      const move = (x: number, y: number): void => {
        [px, py] = [x, y];
        hit = delaunay.find(x, y, hit < 0 ? 0 : hit);
        draw();
      };
      canvas.addEventListener('pointermove', (e) => move(...d3.pointer(e)));
      move(px, py);
      if (stage.preview) {
        // The ghost pointer sweeps a figure-eight; its events reach the same listener.
        const ghost = stage.ghost();
        const run = async (): Promise<void> => {
          const pts8 = d3.range(0, 2 * Math.PI, 0.25).map((a): [number, number] => [width / 2 + Math.sin(a) * width * 0.38, height / 2 + Math.sin(2 * a) * height * 0.3]);
          while (stage.alive) await ghost.glide(canvas, pts8, 5200);
        };
        void run();
      }
    },
    { height: 460 },
  );

export default mount;
