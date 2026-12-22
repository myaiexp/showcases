// Delaunay.from(points): edges, sites and a walking triangle highlight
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
      let n = stage.preview ? 40 : 90;
      let delaunay = d3.Delaunay.from([] as [number, number][]);
      let walk = 0;

      function build(): void {
        const rnd = d3.randomLcg(n);
        const pts = d3.range(n).map((): [number, number] => [12 + rnd() * (width - 24), 12 + rnd() * (height - 24)]);
        delaunay = d3.Delaunay.from(pts);
      }
      function draw(): void {
        context.clearRect(0, 0, width, height);
        const tris = delaunay.triangles.length / 3;
        context.beginPath();
        delaunay.render(context);
        context.strokeStyle = '#3f5f8a';
        context.lineWidth = 1;
        context.stroke();
        const i = walk % Math.max(1, tris);
        context.beginPath(), delaunay.renderTriangle(i, context), (context.fillStyle = 'rgba(233,196,106,0.75)'), context.fill();
        context.beginPath();
        delaunay.renderHull(context);
        context.strokeStyle = '#e76f51';
        context.lineWidth = 2;
        context.stroke();
        context.beginPath(), delaunay.renderPoints(context, stage.preview ? 2 : 3), (context.fillStyle = '#e8eef7'), context.fill();
        context.fillStyle = '#9db4d0';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`${n} points · ${tris} triangles · renderTriangle(${i})`, 8, 16);
      }
      build();
      if (stage.bar) slider(stage.bar, 'points', [4, 400, 1], n, (v) => ((n = v), build(), draw()));
      stage.own(d3.interval(() => (walk++, draw()), 90));
      stage.every(4000, (i) => stage.preview && ((n = [40, 12, 80, 25][i % 4]!), build()));
    },
    { height: 460 },
  );

export default mount;
