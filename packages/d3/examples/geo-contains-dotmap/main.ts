// A lon-lat grid scanned row by row with geoContains against the land polygon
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
      const projection = d3.geoEqualEarth().fitExtent([[4, 4], [width - 4, height - 4]], { type: 'Sphere' });
      let step = stage.preview ? 4 : 2.5;
      let hits: [number, number][] = [];
      let misses: [number, number][] = [];
      let lat = 90;

      function reset(): void {
        hits = [];
        misses = [];
        lat = 88;
      }
      function drawAll(): void {
        context.clearRect(0, 0, width, height);
        context.beginPath(), d3.geoPath(projection, context)({ type: 'Sphere' }), (context.fillStyle = '#0b1d30'), context.fill();
        const dot = Math.max(1, step * 0.28 * (width / 360) * 1.6);
        context.fillStyle = 'rgba(120,150,190,0.25)';
        for (const p of misses) context.fillRect(p[0] - 0.5, p[1] - 0.5, 1, 1);
        context.fillStyle = mapColors.accent;
        for (const p of hits) context.fillRect(p[0] - dot / 2, p[1] - dot / 2, dot, dot);
        context.beginPath(), d3.geoPath(projection, context)({ type: 'Sphere' }), (context.strokeStyle = mapColors.line), context.stroke();
        context.fillStyle = '#e8eef7';
        context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
        context.fillText(`geoContains(land, [λ, ${lat.toFixed(1)}°]) · ${hits.length} inside`, 8, height - 8);
      }
      reset();
      stage.own(
        d3.timer(() => {
          if (lat < -88) {
            if (stage.preview && lat < -92) reset();
            lat -= 0.2;
          } else {
            for (let lon = -180; lon <= 180; lon += step) {
              const p = projection([lon, lat]);
              if (!p) continue;
              (d3.geoContains(land, [lon, lat]) ? hits : misses).push(p);
            }
            lat -= step;
          }
          drawAll();
        }),
      );
      if (stage.bar) slider(stage.bar, 'grid step (°)', [1, 8, 0.5], step, (v) => ((step = v), reset()));
    },
    { height: 440 },
  );

export default mount;
