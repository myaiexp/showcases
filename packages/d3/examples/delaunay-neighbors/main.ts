// Breadth-first rings over delaunay.neighbors, spreading from a start site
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
      const rnd = d3.randomLcg(12);
      const n = stage.preview ? 90 : 260;
      const pts = d3.range(n).map((): [number, number] => [rnd() * width, rnd() * height]);
      const delaunay = d3.Delaunay.from(pts);
      const voronoi = delaunay.voronoi([0, 0, width, height]);
      const color = d3.scaleSequential(d3.interpolateTurbo).domain([0, 14]);
      let dist: number[] = [];
      let shown = 0;
      let maxRing = 0;

      function flood(start: number): void {
        dist = new Array<number>(n).fill(-1);
        dist[start] = 0;
        let ring = [start];
        let d = 0;
        while (ring.length) {
          const next: number[] = [];
          for (const i of ring)
            for (const j of delaunay.neighbors(i)) if (dist[j] === -1) (dist[j] = d + 1), next.push(j);
          ring = next;
          d++;
        }
        maxRing = d3.max(dist)!;
        shown = 0;
      }
      function draw(): void {
        context.clearRect(0, 0, width, height);
        for (const cell of voronoi.cellPolygons()) {
          const d = dist[cell.index]!;
          context.beginPath();
          context.moveTo(...cell[0]!);
          for (const q of cell.slice(1)) context.lineTo(...q);
          context.closePath();
          context.fillStyle = d >= 0 && d <= shown ? color(d) : '#121a28';
          context.fill();
          context.strokeStyle = '#0b0f14';
          context.stroke();
        }
        context.fillStyle = '#fff';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`hop ${Math.min(shown, maxRing)} of ${maxRing} · neighbors(i)`, 8, 16);
      }
      flood(delaunay.find(width / 2, height / 2));
      canvas.addEventListener('pointerdown', (e) => flood(delaunay.find(...d3.pointer(e))));
      stage.own(d3.interval(() => {
        if (shown > maxRing + 8) flood(Math.floor(rnd() * n));
        else shown++;
        draw();
      }, stage.preview ? 140 : 110));
    },
    { height: 460 },
  );

export default mount;
