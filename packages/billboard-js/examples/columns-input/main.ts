// data.columns: one array per series, the series name first
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: [
          ['north', 30, 200, 100, 400, 150, 250],
          ['south', 50, 20, 10, 40, 15, 25],
        ],
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2200, (i) => {
    // A column with a known name updates that series in place.
    chart.load({ columns: [['south', ...randInts(6, 10, 120, i + 1)]] });
  });
  stage.say(stage.preview ? "columns: [['north', 30, 200, …]]" : "data.columns: each series is one array, ['north', 30, 200, 100, …]. Loading ['south', …] again swaps its values.");
});
