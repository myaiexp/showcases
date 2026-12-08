// data.empty.label.text: the message shown when there is nothing to draw
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const sets = (seed: number): (string | number)[][] => [['orders', ...randInts(6, 20, 100, seed)]];
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: bar(), columns: sets(1), empty: { label: { text: 'No data to show' } } },
      legend: { show: false },
    }),
  );

  stage.every(4200, (i) => {
    chart.unload();
    stage.after(2000, () => chart.load({ columns: sets(i + 2) }));
  });
  stage.button('Unload', { onClick: () => chart.unload() });
  stage.button('Load', { onClick: () => chart.load({ columns: sets(7) }) });
  stage.say(stage.preview ? "data.empty.label.text: 'No data to show'" : 'The chart unloads everything every few seconds; the empty plot shows the text from data.empty.label.text.');
});
