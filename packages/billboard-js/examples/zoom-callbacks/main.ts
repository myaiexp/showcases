// Zoom callbacks: start, during and end of a zoom, with the domain
import bb, { line, zoom } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const fmt = (d: unknown): string => JSON.stringify((d as number[]).map((v) => Math.round(Number(v))));
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['v', ...walk(100, 50, 8, 4)]], type: line() },
        zoom: {
          enabled: zoom(),
          onzoomstart: () => stage.log('onzoomstart'),
          onzoom: (d) => stage.log(`onzoom    ${fmt(d)}`),
          onzoomend: (d) => stage.log(`onzoomend ${fmt(d)}`),
        },
        point: { show: false },
        legend: { show: false },
      }),
    );
    stage.every(1800, (i) => chart.zoom(i % 2 ? [0, 99] : [20, 50]));
    stage.say('zoom.onzoomstart / onzoom / onzoomend');
  },
  { hint: 'Scroll over the chart and watch the log' },
);
