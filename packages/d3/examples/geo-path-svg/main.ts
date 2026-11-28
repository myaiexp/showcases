// Countries and cities as SVG paths from one geoPath
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { world } from '../../shared/data.ts';
import { cityList, mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries } = await world();
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const projection = d3.geoNaturalEarth1().fitSize([width - 8, height - 8], { type: 'Sphere' }).translate([width / 2, height / 2]);
      const path = d3.geoPath(projection);
      svg.append('path').attr('d', path({ type: 'Sphere' })).attr('fill', mapColors.sea);
      svg.append('path').attr('d', path(d3.geoGraticule10())).attr('fill', 'none').attr('stroke', mapColors.grid);
      svg.append('g').attr('fill', mapColors.land).attr('stroke', mapColors.border).attr('stroke-width', 0.4).selectAll('path').data(countries.features).join('path').attr('d', path).append('title').text((d) => d.properties.name);
      svg.append('path').attr('d', path({ type: 'Sphere' })).attr('fill', 'none').attr('stroke', mapColors.line);
      const dots = svg.append('g').attr('fill', mapColors.accent).attr('fill-opacity', 0.85).attr('stroke', '#fff').attr('stroke-width', 0.8).selectAll('path').data(cityList).join('path');
      const label = svg.append('text').attr('x', 10).attr('y', height - 10).attr('fill', '#9db4d0').attr('font-size', stage.preview ? 10 : 13).attr('font-family', 'ui-monospace, monospace');
      const base = stage.preview ? 3 : 5;

      stage.own(
        d3.timer((ms) => {
          const r = base * (0.7 + 0.6 * Math.sin(ms / 400) ** 2);
          path.pointRadius(r);
          dots.attr('d', (d) => path({ type: 'Point', coordinates: d.p }));
          label.text(`path.pointRadius(${r.toFixed(1)})`);
        }),
      );
    },
    { height: 460 },
  );

export default mount;
