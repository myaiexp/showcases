// BigInt Values: integers beyond the safe range on a number axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

// Every value is above Number.MAX_SAFE_INTEGER (about 9.007e15), so it is written as a bigint.
// Keep to one numeric type per field: mixing number and bigint logs a warning.
const data = [
  { ledger: 'Alpha', balance: BigInt('12000000000000001') },
  { ledger: 'Bravo', balance: BigInt('45000000000000003') },
  { ledger: 'Charlie', balance: BigInt('31000000000000007') },
  { ledger: 'Delta', balance: BigInt('58000000000000009') },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar: the tooltip and axis show the bigint values.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [{ type: 'bar', xKey: 'ledger', yKey: 'balance', yName: 'Balance' }],
      axes: {
        x: { type: 'category' },
        y: {
          type: 'number',
          title: { text: 'Balance (quadrillions)' },
          label: { formatter: ({ value }) => (Number(value) / 1e15).toFixed(1) },
        },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 4) + 0.5) / 4, 0.7));
  }
  return stage.dispose;
}
