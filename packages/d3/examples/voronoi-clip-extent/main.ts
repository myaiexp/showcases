// The same points clipped by an extent that grows and shrinks (xmin, ymin, xmax
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      const rnd = d3.randomLcg(61);
      const pts = d3.range(stage.preview ? 24 : 40).map((): [number, number] => [width * (0.2 + 0.6 * rnd()), height * (0.2 + 0.6 * rnd())]);
      const delaunay = d3.Delaunay.from(pts);
      const color = d3.scaleOrdinal(d3.schemeTableau10);
      let pad = 0.1;

      function draw(): void {
        const m = pad * Math.min(width, height);
        const voronoi = delaunay.voronoi([m, m, width - m, height - m]);
        context.clearRect(0, 0, width, height);
        for (const cell of voronoi.cellPolygons()) {
          context.beginPath(), voronoi.renderCell(cell.index, context);
          context.fillStyle = color(String(cell.index % 10));
          context.globalAlpha = 0.65;
          context.fill();
        }
        context.globalAlpha = 1;
        context.beginPath();
        voronoi.render(context);
        context.strokeStyle = '#0b0f14';
        context.lineWidth = 1.2;
        context.stroke();
        context.beginPath();
        voronoi.renderBounds(context);
        context.strokeStyle = '#fff';
        context.lineWidth = 2;
        context.stroke();
        context.beginPath(), delaunay.renderPoints(context, 2.5), (context.fillStyle = '#0b0f14'), context.fill();
        context.fillStyle = '#fff';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`voronoi([${Math.round(voronoi.xmin)}, ${Math.round(voronoi.ymin)}, ${Math.round(voronoi.xmax)}, ${Math.round(voronoi.ymax)}])`, 8, height - 8);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'inset', [0, 0.45, 0.005], pad, (v) => ((pad = v), draw()));
      else stage.own(d3.timer((ms) => ((pad = 0.02 + 0.2 * (0.5 + 0.5 * Math.sin(ms / 900))), draw())));
    },
    { height: 440 },
  );

export default mount;
