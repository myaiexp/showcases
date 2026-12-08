// Zoom limits: x kept between 20 and 80
import bb, { line, zoom } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        data: { columns: [['v', ...walk(100, 50, 8, 2)]], type: line() },
        zoom: { enabled: zoom(), x: { min: 20, max: 80 } },
        point: { show: false },
        legend: { show: false },
      }),
    );
    stage.button('zoom.max(60)', { onClick: () => (chart.zoom.max(60), stage.info(`zoom max: ${chart.zoom.max()}`)) });
    stage.button('zoom.max(80)', { onClick: () => (chart.zoom.max(80), stage.info(`zoom max: ${chart.zoom.max()}`)) });
    stage.every(1800, (i) => chart.zoom(i % 2 ? [0, 99] : [30, 70]));
    stage.say('zoom.x: { min: 20, max: 80 } clamps what you can reach');
  },
  { hint: 'Wheel out as far as you can: the view stops at 20..80' },
);
