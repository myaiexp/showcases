// Tooltip position: always at the top edge, left-aligned to the pointer
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['visits', ...randInts(8, 20, 90, 2)]], type: bar() },
      tooltip: {
        position(_data, width, _height, _element, pos) {
          return { top: 0, left: Math.max(0, pos.x - width / 2) };
        },
      },
      legend: { show: false },
    }),
  );
  stage.every(1000, (i) => chart.tooltip.show({ index: i % 8 }));
  stage.say('tooltip.position returns { top: 0, left } from the pointer x');
});
