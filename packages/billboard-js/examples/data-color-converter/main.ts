// data.color: (color, d) => colour: rewrite colours for the whole chart
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [['load', ...randInts(8, 20, 100, seed)]];

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: bar(),
        columns: sets(1),
        // Bars over 80 turn red, whatever the series colour was.
        color: (color: string, d: { value?: number }) => ((d.value ?? 0) > 80 ? '#ff5d5d' : color),
      },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: sets(i + 2) }));
  stage.say(stage.preview ? 'data.color: (color, d) => …' : 'data.color is called with the default colour and the point: values over 80 are painted red.');
});
