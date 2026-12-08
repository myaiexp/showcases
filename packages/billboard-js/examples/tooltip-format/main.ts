// Tooltip format: custom title, series name and value
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['sales', ...randInts(6, 1000, 5000, 1)],
          ['costs', ...randInts(6, 500, 3000, 2)],
        ],
        type: bar(),
      },
      tooltip: {
        format: {
          title: (x: number | Date) => `Week ${Number(x) + 1}`,
          name: (name: string) => name.toUpperCase(),
          value: (v: number) => `$${v.toLocaleString('en')}`,
        },
      },
      legend: { show: false },
    }),
  );
  stage.every(1100, (i) => chart.tooltip.show({ index: i % 6 }));
  stage.say('tooltip.format: title "Week 3", name upper-cased, value "$3,200"');
});
