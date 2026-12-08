// category() and categories(): rename the labels of a category axis
import bb, { bar, category } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...category(),
      data: { columns: [['v', ...randInts(4, 20, 90, 3)]], type: bar() },
      axis: { x: { type: 'category', categories: ['Q1', 'Q2', 'Q3', 'Q4'] } },
      legend: { show: false },
    }),
  );
  stage.every(2000, (i) => {
    if (i % 2 === 0) {
      chart.categories(['Spring', 'Summer', 'Autumn', 'Winter']);
      stage.say("chart.categories(['Spring', 'Summer', ...])");
    } else {
      chart.category(0, 'First');
      chart.category(3, 'Last');
      stage.say("chart.category(0, 'First'), chart.category(3, 'Last')");
    }
  });
  stage.say("chart.categories(['Spring', 'Summer', 'Autumn', 'Winter'])");
});
