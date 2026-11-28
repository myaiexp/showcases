// Dot map
import { Chart } from '@antv/g2';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { csv, json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const us = await json<Topology<{ states: GeometryCollection }>>('us-10m.json');
      const airports = await csv('airports.csv'); // iata, name, latitude, longitude
      chart.options({
        type: 'geoView',
        coordinate: { type: 'albersUsa' },
        padding: stage.preview ? 0 : 'auto',
        children: [
          { type: 'geoPath', data: feature(us, us.objects.states).features, style: { fill: '#1d2430', stroke: '#4a5568', lineWidth: 1 } },
          {
            type: 'point',
            data: airports,
            encode: { x: 'longitude', y: 'latitude', color: '#5cc8ff', shape: 'point', size: stage.preview ? 1 : 2 },
            style: { opacity: 0.8 },
            tooltip: { title: 'name', items: [{ name: 'Code', field: 'iata' }, { name: 'City', field: 'city' }] },
          },
        ],
      });
      await chart.render();
    },
  );

export default mount;
