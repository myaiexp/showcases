// Time Value Formats: Date, epoch milliseconds and ISO strings in one field
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a point: each x value was supplied in a different format.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { time: new Date(2023, 0, 1), value: 50 }, // a JavaScript Date
        { time: 1672531200000 + 14 * 86_400_000, value: 65 }, // Unix epoch in milliseconds
        { time: '2023-02-01', value: 78 }, // an ISO 8601 date
        // An ISO 8601 date-time. No `Z`: mixing zoned and unzoned strings in one column logs
        // an "ambiguous" warning, so both strings here are local time like the Dates.
        { time: '2023-02-20T14:30:00', value: 90 },
        { time: new Date(2023, 2, 15), value: 72 },
      ],
      series: [{ type: 'line', xKey: 'time', yKey: 'value', yName: 'Value' }],
      axes: {
        x: { type: 'time', label: { format: '%d %b' } },
        y: { type: 'number' },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 5) + 0.1) / 4.5, 0.5));
  }
  return stage.dispose;
}
