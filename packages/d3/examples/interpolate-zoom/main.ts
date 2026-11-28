// A flight path computed by interpolateZoom across a field of points
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

// @types/d3-interpolate lacks interpolateZoom.rho, which the docs describe
const zoomRho = (rho: number): typeof d3.interpolateZoom => (d3.interpolateZoom as unknown as { rho(r: number): typeof d3.interpolateZoom }).rho(rho);

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    (stage) => {
      const { width, height } = stage;
      const { context } = stage.canvas();
      const rnd = d3.randomLcg(21);
      const size = 1000;
      const stars = d3.range(stage.preview ? 700 : 1800).map(() => ({ x: rnd() * size, y: rnd() * size, r: 0.5 + rnd() ** 3 * 3, h: rnd() * 90 + 190 }));
      // Views are [centre x, centre y, visible width], the shape interpolateZoom wants.
      const views: [number, number, number][] = [[500, 500, 1000], [150, 200, 40], [820, 760, 120], [300, 800, 8], [600, 300, 600]];
      // Dense clusters around each place the flight visits, so every zoom level has something to see.
      for (const [vx, vy, vw] of [[150, 200, 40], [820, 760, 120], [300, 800, 8], [600, 300, 600]] as const)
        for (let i = 0; i < 160; i++) stars.push({ x: vx + (rnd() - 0.5) * vw, y: vy + (rnd() - 0.5) * vw, r: 0.5 + rnd() ** 3 * 3, h: rnd() * 90 + 190 });
      let rho = Math.SQRT2;
      let k = 0;
      let t0 = performance.now();
      let from = views[0]!, to = views[1]!;
      let interp = zoomRho(rho)(from, to);
      const info = { dur: interp.duration };

      function plan(): void {
        from = views[k % views.length]!;
        to = views[(k + 1) % views.length]!;
        interp = zoomRho(rho)(from, to);
        info.dur = Math.max(900, interp.duration / (stage.preview ? 1.4 : 1)) + 400;
        t0 = performance.now();
      }
      plan();
      const trail: [number, number][] = [];
      stage.own(
        d3.timer(() => {
          const el = performance.now() - t0;
          if (el > info.dur) { k++; plan(); trail.length = 0; }
          const t = Math.min(1, el / (info.dur - 400));
          const [cx, cy, w] = interp(d3.easeLinear(t));
          const scale = width / w;
          trail.push([cx, cy]);
          context.clearRect(0, 0, width, height);
          context.fillStyle = '#080c14';
          context.fillRect(0, 0, width, height);
          // A grid at every decade of scale that is currently readable.
          for (const step of [1, 10, 100]) {
            const px = step * scale;
            if (px < 14) continue;
            context.strokeStyle = `rgba(120,150,200,${Math.min(0.22, (px - 14) / 120)})`;
            context.beginPath();
            for (let gx = Math.ceil((cx - width / scale / 2) / step) * step; gx < cx + width / scale / 2; gx += step) context.moveTo((gx - cx) * scale + width / 2, 0), context.lineTo((gx - cx) * scale + width / 2, height);
            for (let gy = Math.ceil((cy - height / scale / 2) / step) * step; gy < cy + height / scale / 2; gy += step) context.moveTo(0, (gy - cy) * scale + height / 2), context.lineTo(width, (gy - cy) * scale + height / 2);
            context.stroke();
          }
          for (const s of stars) {
            const px = (s.x - cx) * scale + width / 2, py = (s.y - cy) * scale + height / 2;
            if (px < -20 || px > width + 20 || py < -20 || py > height + 20) continue;
            const r = Math.min(30, s.r * Math.sqrt(scale) * 0.6);
            context.fillStyle = `hsl(${s.h},80%,${60 + s.r * 8}%)`;
            context.globalAlpha = Math.min(1, 0.4 + r / 3);
            context.beginPath(), context.arc(px, py, Math.max(0.4, r), 0, 2 * Math.PI), context.fill();
          }
          context.globalAlpha = 1;
          // The inset map shows the whole field, the current window and the trail so far.
          const m = stage.preview ? 54 : 90;
          const ox = width - m - 8, oy = 8, ms = m / size;
          context.fillStyle = 'rgba(8,12,20,0.85)';
          context.fillRect(ox, oy, m, m);
          context.strokeStyle = '#2c3d55';
          context.strokeRect(ox, oy, m, m);
          context.strokeStyle = '#e9c46a';
          context.beginPath();
          trail.forEach(([x, y], i) => (i ? context.lineTo(ox + x * ms, oy + y * ms) : context.moveTo(ox + x * ms, oy + y * ms)));
          context.stroke();
          const wh = (w * height) / width;
          context.strokeStyle = '#fff';
          context.strokeRect(ox + (cx - w / 2) * ms, oy + (cy - wh / 2) * ms, Math.max(1.5, w * ms), Math.max(1.5, wh * ms));
          context.fillStyle = '#c9d3e0';
          context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
          context.fillText(`rho ${rho.toFixed(2)} · duration ${Math.round(interp.duration)} ms`, 8, height - 10);
        }),
      );
      if (stage.bar) slider(stage.bar, 'rho', [0.1, 3, 0.05], rho, (v) => ((rho = v), plan()));
    },
    { height: 440 },
  );

export default mount;
