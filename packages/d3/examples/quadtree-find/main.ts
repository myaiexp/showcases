// Thousands of points in a quadtree; find() answers the pointer without a scan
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
      const { canvas, context } = stage.canvas();
      const rnd = d3.randomNormal.source(d3.randomLcg(2));
      const pick = d3.randomLcg(3);
      const n = stage.preview ? 800 : 3000;
      const pts: [number, number][] = d3.range(n).map(() => {
        const c = [[0.3, 0.4], [0.7, 0.55], [0.5, 0.8]][Math.floor(pick() * 3)]!;
        return [rnd(c[0]! * width, width * 0.09)(), rnd(c[1]! * height, height * 0.12)()];
      });
      const tree = d3.quadtree<[number, number]>().extent([[0, 0], [width, height]]).addAll(pts);
      let radius = 40;
      let pointer: [number, number] | null = null;
      canvas.addEventListener('pointermove', (e) => ((pointer = d3.pointer(e)), draw()));
      canvas.addEventListener('pointerleave', () => ((pointer = null), draw()));

      function draw(): void {
        context.clearRect(0, 0, width, height);
        context.strokeStyle = 'rgba(100,130,180,0.25)';
        context.beginPath();
        tree.visit((_, x0, y0, x1, y1) => void context.rect(x0, y0, x1 - x0, y1 - y0));
        context.stroke();
        context.fillStyle = '#7fa6d6';
        for (const p of pts) context.fillRect(p[0] - 0.8, p[1] - 0.8, 1.6, 1.6);
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        if (!pointer) return void context.fillText(`${n} points · move the pointer`, 8, 15);
        const hit = tree.find(pointer[0], pointer[1], radius);
        context.setLineDash([4, 3]);
        context.strokeStyle = hit ? '#e9c46a' : '#566a85';
        context.beginPath(), context.arc(pointer[0], pointer[1], radius, 0, 2 * Math.PI), context.stroke();
        context.setLineDash([]);
        if (hit) {
          context.beginPath(), context.moveTo(...pointer), context.lineTo(...hit), (context.strokeStyle = '#fff'), context.stroke();
          context.beginPath(), context.arc(hit[0], hit[1], 4, 0, 2 * Math.PI), (context.fillStyle = '#e9c46a'), context.fill();
        }
        context.fillStyle = '#e8eef7';
        context.fillText(hit ? `find(${pointer[0].toFixed(0)}, ${pointer[1].toFixed(0)}, ${radius}) → [${hit[0].toFixed(0)}, ${hit[1].toFixed(0)}]` : `find(…, ${radius}) → undefined`, 8, 15);
      }
      draw();
      if (stage.bar) slider(stage.bar, 'radius', [5, 200, 1], radius, (v) => ((radius = v), draw()));
      else {
        const ghost = stage.ghost();
        const path = d3.range(0, 2 * Math.PI, 0.3).map((a): [number, number] => [width * (0.5 + 0.3 * Math.cos(a)), height * (0.55 + 0.3 * Math.sin(1.5 * a))]);
        void (async () => {
          while (stage.alive) await ghost.glide(canvas, path, 6000);
        })();
      }
    },
    { height: 460 },
  );

export default mount;
