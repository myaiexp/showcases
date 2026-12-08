// Axis labels with explicit positions on x, y and y2
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['temp', ...randInts(8, 10, 30, 1)],
          ['humidity', ...randInts(8, 40, 90, 2)],
        ],
        axes: { humidity: 'y2' },
        type: line(),
      },
      axis: {
        x: { label: { text: 'Hour', position: 'outer-center' } },
        y: { label: { text: 'Temp C', position: 'outer-middle' } },
        y2: { show: true, label: { text: 'Humidity %', position: 'outer-middle' } },
      },
      legend: { show: false },
    }),
  );
  stage.every(2400, (i) =>
    chart.load({ columns: [['temp', ...randInts(8, 10, 30, 10 + i)], ['humidity', ...randInts(8, 40, 90, 70 + i)]] }),
  );
  stage.say("label.position: 'outer-center' on x, 'outer-middle' on y and y2");
});
