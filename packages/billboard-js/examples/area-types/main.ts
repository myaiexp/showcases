// data.types: three area shapes in one chart
import bb, { area, areaSpline, areaStep } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        columns: [
          ['area', ...randInts(7, 70, 100, 1)],
          ['areaSpline', ...randInts(7, 40, 65, 2)],
          ['areaStep', ...randInts(7, 5, 35, 3)],
        ],
        types: { area: area(), areaSpline: areaSpline(), areaStep: areaStep() },
      },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) =>
    chart.load({
      columns: [
        ['area', ...randInts(7, 70, 100, i + 4)],
        ['areaSpline', ...randInts(7, 40, 65, i + 40)],
        ['areaStep', ...randInts(7, 5, 35, i + 80)],
      ],
    }),
  );
  stage.say(stage.preview ? 'area() | areaSpline() | areaStep()' : 'One chart, three area types: straight, smoothed and stepped, chosen per series in data.types.');
});
