// BubbleCompare plugin: bubble radius scaled between minR and maxR
import bb, { bubble } from 'billboard.js';
import BubbleCompare from 'billboard.js/dist/plugin/billboardjs-plugin-bubblecompare';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['north', [30, 60], [90, 20], [60, 150]],
          ['south', [50, 120], [20, 40], [75, 80]],
        ],
        type: bubble(),
      },
      axis: { x: { padding: 0.5 }, y: { min: 0, max: 110 } },
      legend: { show: false },
      plugins: [new BubbleCompare({ minR: 6, maxR: stage.preview ? 24 : 40, expandScale: 1.3 })],
    }),
  );
  stage.every(1000, (i) => chart.tooltip.show({ data: { id: i % 2 ? 'north' : 'south', index: i % 3, x: i % 3, value: 0 } }));
  stage.say('new BubbleCompare({ minR: 6, maxR: 40, expandScale: 1.3 })');
});
