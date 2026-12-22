// Five cylindrical-family projections with Tissot circles
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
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
        ['geoEquirectangular', d3.geoEquirectangular()],
        ['geoMercator', d3.geoMercator().clipExtent(null)],
        ['geoTransverseMercator', d3.geoTransverseMercator()],
        ['geoEqualEarth', d3.geoEqualEarth()],
        ['geoNaturalEarth1', d3.geoNaturalEarth1()],
      ] as const;
      // Tissot's indicatrices: one 8-degree circle every 30 degrees of longitude and latitude.
      const circle = d3.geoCircle().radius(7).precision(1);
      const tissot = { type: 'MultiPolygon' as const, coordinates: d3.cross(d3.range(-150, 181, 30), d3.range(-60, 61, 30)).map(([lon, lat]) => circle.center([lon!, lat!])().coordinates) };
      const cols = stage.preview ? 1 : 2;
      const rows = Math.ceil(family.length / cols);
      const cw = width / cols, ch = height / rows;
      const graticule = d3.geoGraticule10();

      function draw(only?: number): void {
        context.clearRect(0, 0, width, height);
        family.forEach(([name, p], i) => {
          if (only !== undefined && i !== only) return;
          const x = only !== undefined ? 0 : (i % cols) * cw, y = only !== undefined ? 0 : Math.floor(i / cols) * ch;
          const w = only !== undefined ? width : cw, h = only !== undefined ? height : ch;
          const band = (w: number, s: number, n: number) => ({ type: 'Polygon' as const, coordinates: [[[-w, s], [-w, n], [w, n], [w, s], [-w, s]]] });
          const target = name === 'geoMercator' ? band(180, -75, 78) : name === 'geoTransverseMercator' ? band(80, -80, 80) : { type: 'Sphere' as const };
          p.fitExtent([[x + 6, y + 18], [x + w - 6, y + h - 4]], target);
          const path = d3.geoPath(p, context);
          context.save();
          context.beginPath(), context.rect(x, y, w, h), context.clip();
          context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
          context.beginPath();
          path(graticule);
          context.strokeStyle = mapColors.grid;
          context.lineWidth = 0.5;
          context.stroke();
          context.beginPath(), path(land), (context.fillStyle = mapColors.land), context.fill();
          context.beginPath(), path(tissot), (context.fillStyle = 'rgba(231,111,81,0.7)'), context.fill();
          context.restore();
          context.fillStyle = '#e8eef7';
          context.font = '11px ui-monospace, monospace';
          context.fillText(name, x + 8, y + 13);
        });
      }
      draw();
      if (stage.preview) stage.every(1800, (i) => draw(i % family.length));
    },
    { height: 560 },
  );

export default mount;
