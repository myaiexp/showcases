// Expanding geoCircle rings from a chosen city on a globe that turns to face it
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { cities, mapColors, type CityName } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const names = Object.keys(cities) as CityName[];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { land } = await world();
      const { width, height } = stage;
      const { context } = stage.canvas();
      const projection = d3.geoOrthographic().fitExtent([[8, 8], [width - 8, height - 8]], { type: 'Sphere' }).precision(0.3);
      const path = d3.geoPath(projection, context);
      const graticule = d3.geoGraticule10();
      const circle = d3.geoCircle().precision(2);
      let city: CityName = 'Nairobi';
      let rot: [number, number] = [-cities[city][0], -cities[city][1]];

      stage.own(
        d3.timer((ms) => {
          const target: [number, number] = [-cities[city][0], -cities[city][1]];
          rot = [rot[0] + (target[0] - rot[0]) * 0.06, rot[1] + (target[1] - rot[1]) * 0.06];
          projection.rotate(rot);
          context.clearRect(0, 0, width, height);
          context.beginPath(), path({ type: 'Sphere' }), (context.fillStyle = mapColors.sea), context.fill();
          context.beginPath(), path(graticule), (context.strokeStyle = mapColors.grid), context.stroke();
          context.beginPath(), path(land), (context.fillStyle = mapColors.land), context.fill();
          // Six rings, 15° apart, each drifting outward and fading as its radius approaches 90°.
          for (let i = 0; i < 6; i++) {
            const radius = (((ms / 25 + i * 15) % 90) + 0.01);
            context.beginPath(), path(circle.center(cities[city]).radius(radius)());
            context.strokeStyle = `rgba(233,196,106,${1 - radius / 90})`;
            context.lineWidth = 2;
            context.stroke();
          }
          context.beginPath(), path({ type: 'Point', coordinates: cities[city] }), (context.fillStyle = mapColors.hot), context.fill();
          context.beginPath();
          path({ type: 'Sphere' });
          context.strokeStyle = mapColors.line;
          context.lineWidth = 1;
          context.stroke();
          context.fillStyle = '#e8eef7';
          context.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
          context.fillText(`geoCircle().center(${city}).radius(…°)`, 8, 16);
        }),
      );
      if (stage.bar) select(stage.bar, 'centre', names, city, (v) => (city = v));
      else stage.every(3500, (i) => (city = names[(i * 4) % names.length]!));
    },
    { height: 460 },
  );

export default mount;
