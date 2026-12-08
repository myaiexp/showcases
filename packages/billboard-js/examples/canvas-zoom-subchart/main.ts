// Canvas zoom and subchart: a 10,000-point series with an overview brush
import bb, { area, canvas, subchart, zoom } from 'billboard.js/canvas';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const n = stage.preview ? 3000 : 10000;
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        render: { mode: canvas() },
        data: { columns: [['v', ...walk(n, 60, 3, 4, 0)]], type: area() },
        zoom: { enabled: zoom() },
        subchart: { show: subchart(), init: { range: [n * 0.2, n * 0.35] } },
        axis: { y: { tick: { count: 4 } } },
        point: { show: false },
        legend: { show: false },
        transition: { duration: 0 },
      }),
    );
    const ranges: [number, number][] = [[0.2, 0.35], [0.5, 0.6], [0.7, 0.95], [0, 1]];
    stage.every(1800, (i) => {
      const [a, b] = ranges[i % 4]!;
      chart.subchart([n * a, n * b]);
    });
    stage.say('zoom() and subchart() on canvas');
  },
  { frame: true, hint: 'Scroll over the plot to zoom, drag the brush in the overview' },
);
