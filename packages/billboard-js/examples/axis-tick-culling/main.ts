// Tick culling: axis.x.tick.culling.max thins out crowded category labels
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const names = Array.from({ length: 40 }, (_, i) => `n${i + 1}`);
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { x: 'x', columns: [['x', ...names], ['load', ...walk(40, 50, 12, 6)]], type: line() },
      axis: { x: { type: 'category', tick: { multiline: false, culling: { max: stage.preview ? 4 : 8 } } } },
      legend: { show: false },
      point: { show: false },
    }),
  );
  stage.every(2400, (i) => chart.load({ columns: [['load', ...walk(40, 50, 12, 60 + i)]] }));
  stage.toggle('culling', {
    checked: true,
    onChange: (on) => {
      chart.config('axis.x.tick.culling', on ? { max: 8 } : false, true);
      stage.say(`axis.x.tick.culling: ${on ? '{ max: 8 }' : 'false'}`);
    },
  });
  stage.say('axis.x.tick.culling.max keeps the labels from piling up');
});
