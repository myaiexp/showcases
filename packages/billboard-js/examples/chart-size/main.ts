// Fixed size: the chart keeps its own width and height inside a larger box
import bb, { areaSpline } from 'billboard.js';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const w0 = stage.preview ? 200 : 520;
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { columns: [['load', ...walk(10, 50, 12, 2)]], type: areaSpline() },
      size: { width: w0, height: stage.preview ? 130 : 260 },
      legend: { show: false },
    }),
  );
  stage.slider('width', {
    min: 200,
    max: 760,
    step: 20,
    value: w0,
    onInput: (v) => {
      chart.resize({ width: v });
      stage.say(`size.width: ${v}`);
    },
  });
  if (stage.preview) stage.every(1800, (i) => chart.resize({ width: i % 2 ? 200 : 140, height: i % 2 ? 130 : 100 }));
  stage.say(`size: { width: ${w0} }`);
});
