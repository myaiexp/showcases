// Rescale: the y axis follows the zoomed window
import bb, { line, zoom } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['price', ...walk(150, 100, 6, 11)]], type: line() },
        zoom: { enabled: zoom(), rescale: true },
        point: { show: false },
        legend: { show: false },
      }),
    );
    const windows: [number, number][] = [[10, 40], [70, 100], [0, 149]];
    stage.every(1800, (i) => chart.zoom(windows[i % 3]!));
    stage.say('zoom.rescale: true refits the y axis to the visible range');
  },
  { hint: 'Wheel over the chart: the y axis refits' },
);
