// data.json: an object of arrays, one key per series
import bb, { spline } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: spline(),
        json: {
          north: [30, 200, 100, 400, 150, 250],
          south: [50, 20, 10, 40, 15, 25],
        },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2200, (i) => {
    chart.load({ json: { south: randInts(6, 10, 160, i + 1) } });
  });
  stage.say(stage.preview ? 'json: { north: [30, 200, …], south: […] }' : 'data.json as an object of arrays: each key is a series name. An array of records works too, with data.keys.');
});
