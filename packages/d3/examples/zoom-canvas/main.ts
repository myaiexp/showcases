// zoom on canvas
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
      const n = stage.preview ? 3000 : 12000;
      const normal = d3.randomNormal.source(d3.randomLcg(5))(0, 1);
      const pts = d3.range(n).map((i) => { const arm = i % 4; const r = Math.abs(normal()) * 0.35 + Math.random() * 0.1; const a = (arm * Math.PI) / 2 + r * 3.2 + normal() * 0.12; return { x: width / 2 + Math.cos(a) * r * height * 0.9, y: height / 2 + Math.sin(a) * r * height * 0.9, t: r }; });
      const color = d3.scaleSequential(d3.interpolatePlasma).domain([0, 0.9]);
      let transform = d3.zoomIdentity;
      function render(): void {
        context.save();
        context.fillStyle = '#0b0b14';
        context.fillRect(0, 0, width, height);
        context.translate(transform.x, transform.y);
        context.scale(transform.k, transform.k);
        const r = 1.3 / Math.sqrt(transform.k);
        for (const p of pts) {
          const [px, py] = transform.apply([p.x, p.y]);
          if (px < -4 || px > width + 4 || py < -4 || py > height + 4) continue;   // transform.apply: cull what is off screen
          context.fillStyle = color(p.t);
          context.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
        }
        context.restore();
      }
      render();
      const zoom = d3.zoom<HTMLCanvasElement, unknown>().scaleExtent([0.5, 40]).on('zoom', (event) => { transform = event.transform; render(); });
      const sel = d3.select(canvas).call(zoom);
      if (stage.preview) {
        const tour = [d3.zoomIdentity.translate(width * 0.1, height * 0.1).scale(3), d3.zoomIdentity.translate(-width * 0.6, -height * 0.3).scale(5), d3.zoomIdentity];
        stage.every(2400, (i) => void sel.transition().duration(1800).call(zoom.transform, tour[i % tour.length]!));
      }
    },
    { height: 420 },
  );

export default mount;
