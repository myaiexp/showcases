// groups(): stack the bars, then unstack them
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [['a', ...randInts(5, 10, 40, 1)], ['b', ...randInts(5, 10, 40, 2)], ['c', ...randInts(5, 10, 40, 3)]],
        type: bar(),
      },
      legend: { show: !stage.preview },
    }),
  );
  stage.every(2000, (i) => {
    if (i % 2 === 0) {
      chart.groups([['a', 'b', 'c']]);
      stage.say("chart.groups([['a', 'b', 'c']])");
    } else {
      chart.groups([]);
      stage.say('chart.groups([])');
    }
  });
  stage.button('stack', { onClick: () => chart.groups([['a', 'b', 'c']]) });
  stage.button('unstack', { onClick: () => chart.groups([]) });
  stage.say("chart.groups([['a', 'b', 'c']])");
});
