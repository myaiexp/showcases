// Canvas dense line: 20,000 points in one canvas
import bb, { area, canvas, line } from 'billboard.js/canvas';
import { walk } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const n = stage.preview ? 5000 : 20000;
    const t0 = performance.now();
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        render: { mode: canvas() },
        data: {
          columns: [['sensor', ...walk(n, 100, 4, 5, 0)], ['baseline', ...walk(n, 60, 1.5, 6, 0)]],
          types: { sensor: line(), baseline: area() },
        },
        point: { show: false },
        axis: { x: { tick: { fit: false, count: 5, format: (x: number | Date) => Math.round(Number(x)) } } },
        legend: { show: !stage.preview },
        transition: { duration: 0 },
      }),
    );
    stage.say(`${n.toLocaleString('en')} points x 2 series on canvas, drawn in ${Math.round(performance.now() - t0)} ms`);
    stage.every(2500, (i) => chart.load({ columns: [['sensor', ...walk(n, 100, 4, 50 + i, 0)]] }));
  },
  { frame: true },
);
