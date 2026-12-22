// Five azimuthal projections of the same turning world, side by side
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
      const family = [
        ['geoAzimuthalEqualArea', d3.geoAzimuthalEqualArea()],
        ['geoAzimuthalEquidistant', d3.geoAzimuthalEquidistant()],
        ['geoGnomonic', d3.geoGnomonic().clipAngle(70)],
        ['geoOrthographic', d3.geoOrthographic()],
        ['geoStereographic', d3.geoStereographic().clipAngle(120)],
      ] as const;
      const cols = stage.preview ? 1 : 5;
      const rows = Math.ceil(family.length / cols);
      const cw = width / cols, ch = (height - 18) / rows;
      const graticule = d3.geoGraticule10();
      let lon = 0, lat = -25;

      const sizeOf = (i: number): { x: number; y: number } => ({ x: (i % cols) * cw, y: 18 + Math.floor(i / cols) * ch });
      family.forEach(([, p], i) => {
        const { x, y } = sizeOf(i);
        p.fitExtent([[x + 6, y + 14], [x + cw - 6, y + ch - 6]], { type: 'Sphere' });
      });

      function draw(only?: number): void {
        context.clearRect(0, 0, width, height);
        family.forEach(([name, p], i) => {
          if (only !== undefined && i !== only) return;
          const { x, y } = sizeOf(only !== undefined ? 0 : i);
          if (only !== undefined) p.fitExtent([[x + 4, y + 4], [width - 4, height - 4]], { type: 'Sphere' });
          p.rotate([-lon, -lat]);
          const path = d3.geoPath(p, context);
          context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
          context.beginPath();
          path(graticule);
          context.strokeStyle = mapColors.grid;
          context.lineWidth = 0.5;
          context.stroke();
          context.beginPath(), path(land), (context.fillStyle = mapColors.land), context.fill();
          context.beginPath();
          path({ type: 'Sphere' });
          context.strokeStyle = mapColors.line;
          context.lineWidth = 1;
          context.stroke();
          context.fillStyle = '#e8eef7';
          context.font = `${stage.preview ? 11 : 10}px ui-monospace, monospace`;
          context.textAlign = 'center';
          context.fillText(name, only !== undefined ? width / 2 : x + cw / 2, only !== undefined ? 14 : y + 8);
          context.textAlign = 'start';
        });
      }
      draw();
      if (stage.bar) {
        slider(stage.bar, 'longitude', [-180, 180, 1], lon, (v) => ((lon = v), draw()));
        slider(stage.bar, 'latitude', [-90, 90, 1], lat, (v) => ((lat = v), draw()));
      } else {
        stage.own(d3.timer((ms) => ((lon = ms / 40), draw(Math.floor(ms / 2200) % family.length))));
      }
    },
    { height: 300 },
  );

export default mount;
