// Transaction: Rolling Window: add the newest reading and remove the oldest
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const WINDOW = 30;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'A new reading arrives every 400 ms; the oldest one leaves.' });
  const rand = seeded(5);
  let time = Date.UTC(2026, 0, 1, 9, 0, 0);
  let level = 50;
  const reading = () => {
    time += 5_000;
    level = Math.min(95, Math.max(5, level + (rand() - 0.5) * 12));
    return { time: new Date(time), level: Math.round(level * 10) / 10 };
  };
  const readings = Array.from({ length: WINDOW }, reading);

  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data: readings,
      series: [{ type: 'line', xKey: 'time', yKey: 'level', yName: 'Tank level (%)', marker: { enabled: false } }],
      axes: {
        x: { type: 'time', nice: false, label: { format: '%H:%M:%S' } },
        y: { type: 'number', min: 0, max: 100 },
      },
    }),
  );

  stage.every(400, () => {
    const added = reading();
    readings.push(added);
    const removed = readings.splice(0, 1);
    // One transaction slides the readings: no new array is built or sent.
    void chart.applyTransaction({ add: [added], remove: removed });
  });
  return stage.dispose;
}
