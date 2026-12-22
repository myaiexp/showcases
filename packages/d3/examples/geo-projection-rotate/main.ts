// Rotating the sphere before projecting: lambda
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { land } = await world();
      const { width, height } = stage;
      const { context } = stage.canvas();
      const globeW = stage.preview ? width : width * 0.45;
      const globe = d3.geoOrthographic().fitExtent([[8, 20], [globeW - 8, height - 8]], { type: 'Sphere' });
      const flat = d3.geoEquirectangular().fitExtent([[globeW + 6, height * 0.25], [width - 6, height * 0.75]], { type: 'Sphere' });
      const graticule = d3.geoGraticule10();
      const a = { l: 0, p: -20, g: 0 };

      function draw(): void {
        context.clearRect(0, 0, width, height);
        for (const [p, showSea] of [[globe, true], ...(stage.preview ? [] : [[flat, true] as const])] as const) {
          p.rotate([a.l, a.p, a.g]);
          const path = d3.geoPath(p, context);
          if (showSea) context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
          context.beginPath(), path(graticule), (context.strokeStyle = mapColors.grid), context.stroke();
          context.beginPath(), path(land), (context.fillStyle = mapColors.land), context.fill();
          context.beginPath(), path({ type: 'Sphere' }), (context.strokeStyle = mapColors.line), context.stroke();
        }
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`rotate([${a.l.toFixed(0)}, ${a.p.toFixed(0)}, ${a.g.toFixed(0)}])`, 8, 14);
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'λ (lambda)', [-180, 180, 1], a.l, (v) => ((a.l = v), draw()));
        slider(stage.bar, 'φ (phi)', [-90, 90, 1], a.p, (v) => ((a.p = v), draw()));
        slider(stage.bar, 'γ (gamma)', [-180, 180, 1], a.g, (v) => ((a.g = v), draw()));
      } else {
        stage.own(d3.timer((ms) => {
          a.l = ms / 30;
          a.p = -20 + 35 * Math.sin(ms / 2500);
          a.g = 40 * Math.sin(ms / 3700);
          draw();
        }));
      }
    },
    { height: 380 },
  );

export default mount;
