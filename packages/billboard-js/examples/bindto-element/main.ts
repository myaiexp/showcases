// bindto: an element, or { element, classname }, decides where the chart is drawn
import bb, { bar, line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const left = stage.pane();
  const right = stage.pane();

  const a = stage.own(
    bb.generate({
      bindto: left,
      data: { type: bar(), columns: [['a', ...randInts(5, 20, 90, 1)]] },
      legend: { show: false },
    }),
  );
  const b = stage.own(
    bb.generate({
      bindto: { element: right, classname: 'bb' },
      data: { type: line(), columns: [['b', ...randInts(5, 20, 90, 2)]] },
      legend: { show: false },
    }),
  );

  stage.every(2200, (i) => {
    a.load({ columns: [['a', ...randInts(5, 20, 90, i + 3)]] });
    b.load({ columns: [['b', ...randInts(5, 20, 90, i + 30)]] });
  });
  stage.say(stage.preview ? 'bindto: element | { element, classname }' : 'bindto accepts an element or a selector; the object form also sets the class name of the bound element. One element, one chart.');
});
