// Resolvers: the ESM build registers a chart type or module only when you call its function
import bb, { bar, grid, line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      // Calling grid() registers the grid module and adds its default options ("pattern A").
      ...grid(),
      data: {
        columns: [
          ['sales', ...randInts(7, 40, 160, 1)],
          ['target', ...randInts(7, 80, 110, 2)],
        ],
        // data.types takes the resolver's return value, here 'bar' and 'line'.
        types: { sales: bar(), target: line() },
      },
      grid: { y: { show: true } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2200, (i) => {
    chart.load({ columns: [['sales', ...randInts(7, 40, 160, i + 3)]] });
  });
  stage.say(stage.preview ? 'types: { sales: bar(), target: line() }' : 'The ESM build registers a chart type only when its resolver is called: bar() for the bars, line() for the line.');
});
