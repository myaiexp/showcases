// Bubble map
import { Chart } from '@antv/g2';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { json } from '../../shared/data.ts';
import { seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const topo = await json<Topology<{ boroughs: GeometryCollection }>>('londonBoroughs.json');
      const centroids = await json<{ name: string; cx: number; cy: number }[]>('londonCentroids.json');
      const rng = seeded(4);
      const kinds = ['Business', 'Residential', 'Industrial', 'Mixed'];
      const bubbles = centroids.map((d) => ({ ...d, population: Math.floor(rng() * 500000) + 100000, category: kinds[Math.floor(rng() * 4)] }));
      chart.options({
        type: 'geoView',
        padding: stage.preview ? 0 : 'auto',
        children: [
          { type: 'geoPath', data: feature(topo, topo.objects.boroughs).features, style: { fill: '#1d2430', stroke: '#4a5568', lineWidth: 1 } },
          {
            type: 'point',
            data: bubbles,
            encode: { x: 'cx', y: 'cy', size: 'population', color: 'category', shape: 'point' },
            scale: { size: { range: [4, stage.preview ? 16 : 30] }, color: { range: ['#5b8ff9', '#ff9d4d', '#5ad8a6', '#f5655d'] } },
            style: { opacity: 0.7, stroke: '#fff', lineWidth: 1 },
            legend: stage.preview ? false : { size: false },
            tooltip: { title: 'name', items: [{ name: 'Population', channel: 'size', valueFormatter: (v: number) => v.toLocaleString() }, { name: 'Type', field: 'category' }] },
          },
        ],
      });
      await chart.render();
    },
  );

export default mount;
