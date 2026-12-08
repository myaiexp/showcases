// Drag zoom: drag across the plot to zoom to that range, then reset
import bb, { area, zoom } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['load', ...walk(100, 50, 8, 7)]], type: area() },
        zoom: { enabled: zoom(), type: 'drag', resetButton: { text: 'Zoom out' } },
        point: { show: false },
        legend: { show: false },
      }),
    );
    stage.button('unzoom()', { onClick: () => chart.unzoom() });
    stage.every(1800, (i) => (i % 2 ? chart.unzoom() : chart.zoom([20 + i * 5, 55 + i * 5])));
    stage.say("zoom.type: 'drag' with a 'Zoom out' reset button");
  },
  { hint: 'Drag across the plot to zoom in' },
);
