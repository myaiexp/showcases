// config(): options read and written after the chart exists
import bb, { line } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['v', ...walk(12, 50, 10, 2)]], type: line() },
      legend: { show: false },
    }),
  );
  const steps: [string, unknown][] = [
    ['point.show', false],
    ['axis.rotated', true],
    ['axis.rotated', false],
    ['point.show', true],
  ];
  stage.every(1600, (i) => {
    const [name, value] = steps[i % 4]!;
    chart.config(name, value, true);
    stage.say(`chart.config('${name}', ${String(value)}, true)`);
    stage.info(`chart.config('${name}') -> ${String(chart.config(name))}`);
  });
  stage.say("chart.config('point.show', false, true)");
});
