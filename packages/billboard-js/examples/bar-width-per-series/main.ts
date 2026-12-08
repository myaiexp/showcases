// bar.width: { seriesId: width } sizes each series on its own
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: [
          ['wide', ...randInts(5, 40, 100, 1)],
          ['thin', ...randInts(5, 20, 80, 2)],
        ],
      },
      bar: { width: { wide: 22, thin: { ratio: 0.12, max: 10 } } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['wide', ...randInts(5, 40, 100, i + 3)], ['thin', ...randInts(5, 20, 80, i + 30)]] }));
  stage.say(stage.preview ? 'bar.width: { wide: 22, thin: { ratio } }' : 'bar.width: { wide: 22, thin: { ratio: 0.12, max: 10 } }: a fixed width for one series, a ratio for the other.');
});
