// Canvas flow: a live feed scrolling across a canvas
import bb, { canvas, flow, line } from 'billboard.js/canvas';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const rand = seeded(11);
    let v = 50;
    let t = 0;
    const next = (): number => {
      v = Math.max(5, Math.min(95, v + (rand() - 0.5) * 14));
      return Math.round(v);
    };
    const xs: number[] = [];
    const ys: number[] = [];
    for (; t < 40; t++) {
      xs.push(t);
      ys.push(next());
    }
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        ...flow(),
        render: { mode: canvas() },
        data: { x: 'x', columns: [['x', ...xs], ['feed', ...ys]], type: line() },
        point: { show: false },
        axis: { y: { min: 0, max: 100, padding: 0 } },
        legend: { show: false },
      }),
    );
    stage.every(700, () => {
      chart.flow({ columns: [['x', t], ['feed', next()]], duration: 500 });
      t++;
    });
    stage.say('chart.flow() on render.mode: canvas()');
  },
  { frame: true },
);
