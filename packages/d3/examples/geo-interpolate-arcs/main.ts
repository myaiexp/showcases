// Dots riding geoInterpolate arcs from London across a slowly turning globe
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { world } from '../../shared/data.ts';
import { cities, mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { land } = await world();
      const { width, height } = stage;
      const { context } = stage.canvas();
      const projection = d3.geoOrthographic().fitExtent([[8, 8], [width - 8, height - 8]], { type: 'Sphere' });
      const path = d3.geoPath(projection, context);
      const graticule = d3.geoGraticule10();
      const hub = cities.London;
      const dests = (Object.entries(cities) as [string, [number, number]][]).filter(([n]) => n !== 'London');
      const routes = dests.map(([name, p]) => {
        const f = d3.geoInterpolate(hub, p);
        const km = d3.geoDistance(hub, p) * 6371;
        // 40 samples along t make a LineString the path draws as segments of the great circle.
        const line: d3.ExtendedFeature<d3.GeoGeometryObjects, null> = { type: 'Feature', properties: null, geometry: { type: 'LineString', coordinates: d3.range(0, 1.001, 0.025).map((t) => f(t)) } };
        return { name, f, km, line };
      });
      const color = d3.scaleSequential(d3.interpolateRainbow).domain([0, routes.length]);

      stage.own(
        d3.timer((ms) => {
          projection.rotate([-hub[0] + ms / 90, -25]);
          context.clearRect(0, 0, width, height);
          context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
          context.beginPath(), path(graticule), (context.strokeStyle = mapColors.grid), context.stroke();
          context.beginPath(), path(land), (context.fillStyle = mapColors.land), context.fill();
          routes.forEach((r, i) => {
            context.beginPath();
            path(r.line);
            context.strokeStyle = color(i);
            context.lineWidth = 1.3;
            context.globalAlpha = 0.7;
            context.stroke();
            context.globalAlpha = 1;
            const t = ((ms / 4000 + i * 0.13) % 1);
            const pos = r.f(t);
            context.beginPath(), path({ type: 'Point', coordinates: pos }), (context.fillStyle = '#fff'), context.fill();
          });
          context.beginPath();
          path({ type: 'Sphere' });
          context.strokeStyle = mapColors.line;
          context.lineWidth = 1;
          context.stroke();
          context.fillStyle = '#e8eef7';
          context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
          context.fillText('geoInterpolate(London, city)(t)', 8, 16);
        }),
      );
    },
    { height: 460 },
  );

export default mount;
