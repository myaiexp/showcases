// US unemployment by county: a geoPath choropleth joined to a rate table, with a state outline
import { Chart } from '@antv/g2';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { Mount } from '@/types.ts';
import { csv, json } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const us = await json<Topology<{ counties: GeometryCollection; states: GeometryCollection }>>('us-10m.json');
    const unemployment = await csv('unemployment2.csv'); // id, state, county, rate
    const counties = feature(us, us.objects.counties).features;
    const borders = mesh(us, us.objects.states, (a, b) => a !== b);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'geoView',
      coordinate: { type: 'albersUsa' },
      padding: stage.preview ? 0 : 'auto',
      children: [
        {
          type: 'geoPath',
          data: {
            value: counties,
            // join copies `rate` from the matching unemployment row onto each county feature.
            transform: [{ type: 'join', join: unemployment, on: ['id', 'id'], select: ['rate', 'county', 'state'] }],
          },
          encode: { color: 'rate' },
          scale: { color: { type: 'sequential', palette: 'ylGnBu', unknown: '#222' } },
          style: { stroke: '#0b1220', lineWidth: 0.2 },
          legend: stage.preview ? false : { color: { title: 'Unemployment rate (%)', length: 260 } },
          tooltip: {
            title: (d: any) => `${d.county}, ${d.state}`,
            items: [{ field: 'rate', name: 'rate', valueFormatter: (v: number) => `${v}%` }],
          },
        },
        {
          // A second geoPath on the same projection draws only the borders between states.
          type: 'geoPath',
          data: [borders],
          style: { stroke: '#fff', strokeOpacity: 0.55, lineWidth: 0.7, fill: 'none' },
          tooltip: false,
        },
      ],
    });
    await chart.render();
  });

export default mount;
