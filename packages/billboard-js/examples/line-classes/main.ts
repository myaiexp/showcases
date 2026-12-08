// line.classes: one CSS class per line, here a dashed one and a heavy one
import './style.css';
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
          ['plan', ...randInts(7, 60, 120, 1)],
          ['actual', ...randInts(7, 20, 100, 2)],
          ['stretch', ...randInts(7, 90, 150, 3)],
        ],
      },
      // Lines take the classes in order: plan is plain, actual dashed, stretch heavy.
      line: { classes: ['plain', 'dashed', 'heavy'] },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['actual', ...randInts(7, 20, 100, i + 4)]] }));
  stage.say(stage.preview ? "line.classes: ['plain','dashed','heavy']" : 'line.classes hands each line a class from the list; the example stylesheet dashes one and thickens another.');
});
