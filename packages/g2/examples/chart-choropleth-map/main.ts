// Choropleth map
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
      const us = await json<Topology<{ counties: GeometryCollection; states: GeometryCollection }>>('us-10m.json');
      const rates = await csv('unemployment2.csv'); // id, rate
      chart.options({
        type: 'geoPath',
        coordinate: { type: 'albersUsa' },
        padding: stage.preview ? 0 : 'auto',
        data: {
          value: feature(us, us.objects.counties).features,
          transform: [{ type: 'join', join: rates, on: ['id', 'id'], select: ['rate'] }],
        },
        encode: { color: 'rate' },
        scale: { color: { type: 'threshold', domain: [4, 7, 10], range: ['#2c7fb8', '#7fcdbb', '#fdae61', '#d7191c'], unknown: '#222' } },
        style: { stroke: '#101418', lineWidth: 0.2 },
        legend: stage.preview ? false : { color: { title: 'unemployment (%)' } },
        tooltip: { items: [{ field: 'rate', name: 'rate' }] },
      });
      await chart.render();
    },
  );

export default mount;
