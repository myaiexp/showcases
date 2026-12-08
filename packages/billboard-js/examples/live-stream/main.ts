// Live stream: chart.flow() appends a reading every second and scrolls the oldest one off
import bb, { areaSpline, flow, grid, spline } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const rand = seeded(7);
  let cpu = 42;
  let mem = 61;
  const read = (): [number, number] => {
    cpu = Math.min(98, Math.max(4, cpu + (rand() - 0.5) * 18));
    mem = Math.min(95, Math.max(30, mem + (rand() - 0.5) * 6));
    return [Math.round(cpu), Math.round(mem)];
  };

  // 30 seconds of history to start from, one reading per second.
  let t = Date.now() - 30_000;
  const xs: number[] = [];
  const cpus: number[] = [];
  const mems: number[] = [];
  for (let i = 0; i < 30; i++, t += 1000) {
    const [c, m] = read();
    xs.push(t);
    cpus.push(c);
    mems.push(m);
  }

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      ...flow(),
      ...grid(),
      data: {
        x: 'x',
        columns: [
          ['x', ...xs],
          ['cpu', ...cpus],
          ['memory', ...mems],
        ],
        types: { cpu: areaSpline(), memory: spline() },
        names: { cpu: 'CPU %', memory: 'Memory %' },
      },
      axis: {
        x: { type: 'timeseries', tick: { format: '%H:%M:%S', count: stage.preview ? 3 : 6 } },
        y: { min: 0, max: 100, padding: 0, tick: { values: [0, 25, 50, 75, 100] } },
      },
      grid: { y: { show: true, lines: [{ value: 80, text: 'alert', position: 'start' }] } },
      point: { show: false },
      legend: { show: !stage.preview },
    }),
  );

  // flow() adds the new reading at the right edge and slides the oldest x off the left.
  stage.every(1000, () => {
    const [c, m] = read();
    chart.flow({
      columns: [
        ['x', t],
        ['cpu', c],
        ['memory', m],
      ],
      duration: 800,
    });
    t += 1000;
  });
  stage.say('chart.flow() every second: new reading in, oldest out');
});
