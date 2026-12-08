// Legend format: names longer than 8 characters cut short, full name in the system tooltip
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['d1', ...randInts(5, 10, 50, 1)],
          ['d2', ...randInts(5, 10, 50, 2)],
        ],
        names: { d1: 'North-east region sales', d2: 'South-west region sales' },
        type: bar(),
      },
      legend: {
        tooltip: true,
        format: (id: string) => (id.length > 8 ? `${id.slice(0, 8)}...` : id),
      },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['d1', ...randInts(5, 10, 50, 20 + i)]] }));
  stage.say('legend.format cuts names to 8 characters, legend.tooltip keeps the full one');
});
