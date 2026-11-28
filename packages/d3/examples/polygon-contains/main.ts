// Throw random points at a star
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      const R = Math.min(width, height) * 0.4;
      const cx = width / 2, cy = height / 2;
      const star = d3.range(10).map((i): [number, number] => {
        const a = (i / 10) * 2 * Math.PI - Math.PI / 2;
        const r = i % 2 ? R * 0.42 : R;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      });
      const exact = Math.abs(d3.polygonArea(star));
      const box = { x0: cx - R, y0: cy - R, w: 2 * R, h: 2 * R };
      let rnd = d3.randomLcg(1);
      let inside = 0, total = 0;

      function reset(): void {
        rnd = d3.randomLcg(Math.floor(Math.random() * 1e6) + 1);
        inside = total = 0;
        context.clearRect(0, 0, width, height);
        context.strokeStyle = '#2c3d55';
        context.strokeRect(box.x0, box.y0, box.w, box.h);
        context.beginPath(), context.moveTo(...star[0]!);
        for (const p of star.slice(1)) context.lineTo(...p);
        context.closePath();
        context.strokeStyle = '#e9c46a';
        context.lineWidth = 2;
        context.stroke();
      }
      reset();
      stage.own(
        d3.timer(() => {
          const batch = stage.preview ? 25 : 60;
          for (let i = 0; i < batch; i++) {
            const p: [number, number] = [box.x0 + rnd() * box.w, box.y0 + rnd() * box.h];
            const hit = d3.polygonContains(star, p);
            context.fillStyle = hit ? '#4cc9a0' : '#e76f51';
            context.fillRect(p[0] - 1, p[1] - 1, 2, 2);
            total++;
            if (hit) inside++;
          }
          context.clearRect(0, 0, width, 22);
          context.fillStyle = '#e8eef7';
          context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
          const est = (inside / total) * box.w * box.h;
          context.fillText(stage.preview ? `${total} pts → ${est.toFixed(0)} vs ${exact.toFixed(0)}` : `${total} points → ${est.toFixed(0)}  vs polygonArea ${exact.toFixed(0)}  (${((100 * (est - exact)) / exact).toFixed(1)}%)`, 8, 15);
          if (total > (stage.preview ? 3000 : 20000)) reset();
        }),
      );
      if (stage.bar) button(stage.bar, 'Reset', reset);
    },
    { height: 440 },
  );

export default mount;
