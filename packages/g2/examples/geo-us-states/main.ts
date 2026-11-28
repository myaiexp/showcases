// US states outline map
import { Chart } from '@antv/g2';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const us = await json<Topology<{ states: GeometryCollection }>>('us-10m.json');
      chart.options({
        type: 'geoView',
        coordinate: { type: 'albersUsa' },
        padding: stage.preview ? 0 : 'auto',
        children: [
          { type: 'geoPath', data: feature(us, us.objects.states).features, style: { fill: '#1f2a3a', stroke: 'none' }, tooltip: false },
          { type: 'geoPath', data: [mesh(us, us.objects.states, (a, b) => a !== b)], style: { fill: 'none', stroke: '#8fb4e8', lineWidth: 1 }, tooltip: false },
        ],
      });
      await chart.render();
    },
  );

export default mount;
