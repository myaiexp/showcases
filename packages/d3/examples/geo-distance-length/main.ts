// Great circle against the straight line on Mercator
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { world } from '../../shared/data.ts';
import { cities, mapColors, type CityName } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const pairs: [CityName, CityName][] = [['London', 'Tokyo'], ['San Francisco', 'Moscow'], ['Sydney', 'São Paulo'], ['New York', 'Mumbai'], ['Reykjavik', 'Auckland']];
const labels = pairs.map(([a, b]) => `${a} – ${b}`);

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries } = await world();
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const projection = d3.geoMercator().fitExtent([[2, 2], [width - 2, height - 2]], { type: 'Polygon', coordinates: [[[-180, -62], [-180, 78], [180, 78], [180, -62], [-180, -62]]] }).clipExtent(null);
      const path = d3.geoPath(projection);
      svg.append('rect').attr('width', width).attr('height', height).attr('fill', mapColors.sea);
      svg.append('path').attr('d', path(d3.geoGraticule10())).attr('fill', 'none').attr('stroke', mapColors.grid);
      svg.append('path').attr('d', path(countries)).attr('fill', mapColors.land);
      const arc = svg.append('path').attr('fill', 'none').attr('stroke', mapColors.accent).attr('stroke-width', 2.5);
      const straight = svg.append('line').attr('stroke', mapColors.hot).attr('stroke-width', 2).attr('stroke-dasharray', '6 4');
      const ends = svg.append('g').attr('fill', '#fff');
      const fs = stage.preview ? 10 : 13;
      const text = svg.append('g').attr('font-size', fs).attr('font-family', 'ui-monospace, monospace').attr('paint-order', 'stroke').attr('stroke', '#0b0f14').attr('stroke-width', 3);
      const t1 = text.append('text').attr('x', 8).attr('y', height - 26).attr('fill', mapColors.accent);
      const t2 = text.append('text').attr('x', 8).attr('y', height - 9).attr('fill', mapColors.hot);

      function show(i: number): void {
        const [a, b] = pairs[i]!;
        const A = cities[a], B = cities[b];
        const gc: d3.GeoPermissibleObjects = { type: 'LineString', coordinates: [A, B] };
        arc.attr('d', path(gc));
        const pa = projection(A)!, pb = projection(B)!;
        straight.attr('x1', pa[0]).attr('y1', pa[1]).attr('x2', pb[0]).attr('y2', pb[1]);
        ends.selectAll('circle').data([pa, pb]).join('circle').attr('cx', (d) => d[0]).attr('cy', (d) => d[1]).attr('r', 4);
        const km = d3.geoDistance(A, B) * 6371;
        t1.text(stage.preview ? `great circle ${d3.format(',.0f')(km)} km` : `great circle: geoDistance = ${d3.format(',.0f')(km)} km (geoLength ${d3.format(',.0f')(d3.geoLength(gc) * 6371)} km)`);
        // Mercator pixels per radian at the equator is the scale; the straight segment is longer than it looks in km.
        t2.text(`${stage.preview ? 'flat line' : 'straight on the map'}: ${d3.format(',.0f')((Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / projection.scale()) * 6371)} km${stage.preview ? '' : '-equivalent at the equator'}`);
      }
      show(0);
      if (stage.bar) select(stage.bar, 'route', labels, labels[0]!, (v) => show(labels.indexOf(v)));
      else stage.every(2000, (i) => show(i % pairs.length));
    },
    { height: 440 },
  );

export default mount;
