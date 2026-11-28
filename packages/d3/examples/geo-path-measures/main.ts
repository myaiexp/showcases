// The four measuring methods of geoPath on one picked country
import * as d3 from 'd3';
import type { Mount } from '@/types.ts';
import { world } from '../../shared/data.ts';
import { mapColors } from '../../shared/a-geo-data.ts';
import { createStage } from '../../shared/stage.ts';

const tour = ['Brazil', 'India', 'Australia', 'Egypt', 'Norway', 'Canada', 'Indonesia', 'Chile', 'Madagascar', 'Kazakhstan'];

const mount: Mount = (el, ctx) =>
  createStage(
    el,
    ctx,
    async (stage) => {
      const { countries } = await world();
      const { width, height } = stage;
      const svg = d3.create('svg').attr('width', width).attr('height', height).attr('viewBox', [0, 0, width, height]);
      stage.root.append(svg.node()!);
      const land = { type: 'FeatureCollection' as const, features: countries.features.filter((f) => f.properties.name !== 'Antarctica') };
      const projection = d3.geoEqualEarth().fitExtent([[6, 6], [width - 6, height - 6]], land);
      const path = d3.geoPath(projection);
      const g = svg.append('g').attr('fill', mapColors.land).attr('stroke', mapColors.border).attr('stroke-width', 0.4);
      const shapes = g.selectAll('path').data(land.features).join('path').attr('d', path);
      const overlay = svg.append('g').attr('pointer-events', 'none');
      const fs = stage.preview ? 10 : 13;
      const text = svg.append('text').attr('x', 8).attr('y', height - 10).attr('fill', '#e8eef7').attr('font-size', fs).attr('font-family', 'ui-monospace, monospace').attr('paint-order', 'stroke').attr('stroke', '#0b0f14').attr('stroke-width', 3);

      function show(f: (typeof land.features)[number] | undefined): void {
        overlay.selectAll('*').remove();
        shapes.attr('fill', (d) => (d === f ? mapColors.accent : mapColors.land));
        if (!f) return void text.text('hover a country');
        const [[x0, y0], [x1, y1]] = path.bounds(f);
        const [cx, cy] = path.centroid(f);
        overlay.append('rect').attr('x', x0).attr('y', y0).attr('width', x1 - x0).attr('height', y1 - y0).attr('fill', 'none').attr('stroke', '#fff').attr('stroke-dasharray', '4 3');
        overlay.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 4).attr('fill', mapColors.hot).attr('stroke', '#fff');
        text.text(`${f.properties.name}: area ${d3.format(',.0f')(path.area(f))} px² · perimeter ${d3.format(',.0f')(path.measure(f))} px`);
      }
      shapes.on('pointerenter', (_, d) => show(d)).on('pointerleave', () => show(undefined));
      let i = 0;
      const byName = (n: string) => land.features.find((f) => f.properties.name === n);
      show(byName(tour[0]!));
      if (stage.preview) stage.every(1500, () => show(byName(tour[++i % tour.length]!)));
    },
    { height: 440 },
  );

export default mount;
