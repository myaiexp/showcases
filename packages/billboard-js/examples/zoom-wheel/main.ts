// Wheel zoom: scroll over the plot to zoom the x axis, up to 8x
import bb, { line, zoom } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['signal', ...walk(120, 50, 8, 3)]], type: line() },
        zoom: { enabled: zoom(), type: 'wheel', extent: [1, 8] },
        point: { show: false },
        legend: { show: false },
      }),
    );
    const windows: [number, number][] = [[30, 60], [0, 119], [80, 110], [0, 119]];
    stage.every(1800, (i) => chart.zoom(windows[i % 4]!));
    stage.say("zoom: { enabled: zoom(), type: 'wheel', extent: [1, 8] }");
  },
  { hint: 'Scroll the wheel over the chart to zoom, drag to pan' },
);
