// data.names: readable legend text; data.classes: a hook for your own CSS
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
          ['pv', ...randInts(7, 60, 120, 1)],
          ['ses', ...randInts(7, 20, 80, 2)],
        ],
        names: { pv: 'Page views', ses: 'Sessions' },
        // The series group gets the class bb-target-dashed.
        classes: { ses: 'dashed' },
      },
      legend: { show: true },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['pv', ...randInts(7, 60, 120, i + 3)], ['ses', ...randInts(7, 20, 80, i + 30)]] }));
  stage.say(stage.preview ? "names: { pv: 'Page views' }, classes" : "The legend reads 'Page views' and 'Sessions' (data.names); data.classes puts a class on ses, which the example's CSS dashes.");
});
