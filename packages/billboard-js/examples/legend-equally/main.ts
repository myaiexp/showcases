// Equal width legend items: legend.equally true
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['a', ...randInts(5, 10, 50, 1)],
          ['medium name', ...randInts(5, 10, 50, 2)],
          ['a much longer series name', ...randInts(5, 10, 50, 3)],
        ],
        type: bar(),
      },
      legend: { equally: true },
    }),
  );
  stage.toggle('equally', {
    checked: true,
    onChange: (on) => {
      chart.config('legend.equally', on, true);
      stage.say(`legend.equally: ${on}`);
    },
  });
  if (stage.preview) stage.every(2400, (i) => chart.config('legend.equally', i % 2 === 0, true));
  stage.say('legend.equally: true');
});
