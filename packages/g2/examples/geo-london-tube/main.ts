// London boroughs and tube lines
import { Chart } from '@antv/g2';
import { feature } from 'topojson-client';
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
      const boroughs = await json<Topology<{ boroughs: GeometryCollection }>>('londonBoroughs.json');
      const centroids = await json<{ name: string; cx: number; cy: number }[]>('londonCentroids.json');
      const tube = await json<Topology<{ line: GeometryCollection }>>('londonTubeLines.json');
      chart.options({
        type: 'geoView',
        padding: stage.preview ? 0 : 'auto',
        children: [
          { type: 'geoPath', data: feature(boroughs, boroughs.objects.boroughs).features, style: { fill: '#1d2430', stroke: '#4a5568', lineWidth: 2 } },
          { type: 'text', data: centroids, encode: { x: 'cx', y: 'cy', text: (d: any) => d.name.split(/\W/)[0] }, style: { fontSize: 8, opacity: 0.6, fill: '#ccc' }, tooltip: false },
          {
            type: 'geoPath',
            data: feature(tube, tube.objects.line).features,
            encode: { color: 'id', shape: 'hollow' },
            scale: {
              color: {
                domain: ['Bakerloo', 'Central', 'Circle', 'District', 'DLR', 'Hammersmith & City', 'Jubilee', 'Metropolitan', 'Northern', 'Piccadilly', 'Victoria', 'Waterloo & City'],
                range: ['rgb(137,78,36)', 'rgb(220,36,30)', 'rgb(255,206,0)', 'rgb(1,114,41)', 'rgb(0,175,173)', 'rgb(215,153,175)', 'rgb(106,114,120)', 'rgb(114,17,84)', 'rgb(200,200,200)', 'rgb(0,24,168)', 'rgb(0,160,226)', 'rgb(106,187,170)'],
              },
            },
            legend: stage.preview ? false : undefined,
          },
        ],
      });
      await chart.render();
    },
  );

export default mount;
