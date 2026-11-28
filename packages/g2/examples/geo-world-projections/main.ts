// World map projections
import { Chart } from '@antv/g2';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { select } from '../../shared/controls.ts';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const world = await json<Topology<{ countries: GeometryCollection }>>('countries-50m.json');
      const countries = feature(world, world.objects.countries).features.filter((f: any) => f.properties?.name !== 'Antarctica');
      const kinds = ['mercator', 'equirectangular', 'orthographic', 'azimuthalEqualArea', 'conicEqualArea'] as const;
      const draw = (type: (typeof kinds)[number]) => {
        chart.options({
          type: 'geoPath',
          coordinate: { type },
          data: countries,
          style: { fill: '#2b3d5c', stroke: '#8fb4e8', lineWidth: 0.4 },
          tooltip: { title: (d: any) => d.properties?.name },
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'projection', kinds, 'mercator', (v) => void draw(v));
      await draw('mercator');
    },
  );

export default mount;
