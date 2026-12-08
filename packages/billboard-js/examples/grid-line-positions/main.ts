// Grid line label positions: start, middle and end on y, a category name on x
import bb, { bar, grid } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...grid(),
      data: {
        x: 'x',
        columns: [['x', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['hits', ...randInts(5, 20, 80, 2)]],
        type: bar(),
      },
      axis: { x: { type: 'category' } },
      grid: {
        y: {
          lines: [
            { value: 25, text: 'start', position: 'start' },
            { value: 50, text: 'middle', position: 'middle' },
            { value: 75, text: 'end', position: 'end' },
          ],
        },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['hits', ...randInts(5, 20, 80, 20 + i)]] }));
  stage.say("grid line text at position 'start', 'middle' and 'end'");
});
