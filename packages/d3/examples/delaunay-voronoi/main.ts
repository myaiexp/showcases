// A Voronoi diagram painted cell by cell, with its Delaunay dual overlaid
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { toggle } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      const rnd = d3.randomLcg(5);
      const n = stage.preview ? 26 : 70;
      const pts = d3.range(n).map((): [number, number] => [rnd() * width, rnd() * height]);
      const vel = pts.map((): [number, number] => [(rnd() - 0.5) * 0.35, (rnd() - 0.5) * 0.35]);
      const color = d3.scaleSequential(d3.interpolateSpectral).domain([0, n]);
      let overlay = true;

      stage.own(
        d3.timer(() => {
          for (const [i, p] of pts.entries()) {
            p[0] += vel[i]![0];
            p[1] += vel[i]![1];
            if (p[0] < 0 || p[0] > width) vel[i]![0] *= -1;
            if (p[1] < 0 || p[1] > height) vel[i]![1] *= -1;
          }
          const delaunay = d3.Delaunay.from(pts);
          const voronoi = delaunay.voronoi([0, 0, width, height]);
          context.clearRect(0, 0, width, height);
          for (const cell of voronoi.cellPolygons()) {
            context.beginPath();
            context.moveTo(...cell[0]!);
            for (const q of cell.slice(1)) context.lineTo(...q);
            context.closePath();
            context.fillStyle = color(cell.index);
            context.globalAlpha = 0.8;
            context.fill();
          }
          context.globalAlpha = 1;
          context.beginPath();
          voronoi.render(context);
          context.strokeStyle = '#0b0f14';
          context.lineWidth = 1.5;
          context.stroke();
          if (overlay) context.beginPath(), delaunay.render(context), (context.strokeStyle = 'rgba(255,255,255,0.7)'), (context.setLineDash([3, 3])), context.stroke(), context.setLineDash([]);
          context.beginPath(), delaunay.renderPoints(context, 2.5), (context.fillStyle = '#0b0f14'), context.fill();
        }),
      );
      if (stage.bar) toggle(stage.bar, 'Delaunay edges', overlay, (v) => (overlay = v));
    },
    { height: 460 },
  );

export default mount;
