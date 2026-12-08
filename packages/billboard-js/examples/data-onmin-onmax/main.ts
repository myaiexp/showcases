// data.onmin / data.onmax: the extreme points of the data, after each draw
import bb, { line } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const values = (seed: number): (string | number)[][] => [['load', ...randInts(10, 10, 100, seed)]];
  let lo = '';
  let hi = '';
  type Point = { x: number; value: number };
  const report = (): void => stage.say(lo + ' | ' + hi);

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: line(),
        columns: values(1),
        onmin: (data: Point[]) => {
          lo = 'min ' + data[0]!.value + ' at ' + data[0]!.x;
          report();
        },
        onmax: (data: Point[]) => {
          hi = 'max ' + data[0]!.value + ' at ' + data[0]!.x;
          report();
        },
      },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: values(i + 2) }));
});
